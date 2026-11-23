import type {FetchLike, FetchLikeResponse, ReaderLike} from '../types.ts'

/**
 * The parts of `XMLHttpRequest` used here. The library is built without DOM typings, so they are
 * spelled out rather than taken from `lib.dom.d.ts`.
 */
interface XhrLike {
  readonly readyState: number
  readonly status: number
  readonly responseText: string
  readonly responseURL: string
  withCredentials: boolean
  onreadystatechange: (() => void) | null
  onload: (() => void) | null
  onerror: (() => void) | null
  ontimeout: (() => void) | null
  open(method: string, url: string): void
  setRequestHeader(name: string, value: string): void
  getResponseHeader(name: string): string | null
  send(): void
  abort(): void
}

interface XhrConstructor {
  new (): XhrLike
}

function isXhrConstructor(value: unknown): value is XhrConstructor {
  return typeof value === 'function'
}

const HEADERS_RECEIVED = 2
const LOADING = 3

type ReadResult = {done: false; value: Uint8Array} | {done: true}

/**
 * The reader side of a response body: chunks are pushed in as the request receives them, and
 * handed out to `read()` calls in order.
 */
class BodyReader implements ReaderLike {
  #chunks: Uint8Array[] = []
  #closed = false
  #failure: {error: unknown} | undefined
  #pending: {resolve: (result: ReadResult) => void; reject: (error: unknown) => void} | undefined
  #onCancel: () => void

  constructor(onCancel: () => void) {
    this.#onCancel = onCancel
  }

  push(chunk: Uint8Array): void {
    const pending = this.#pending
    if (pending) {
      this.#pending = undefined
      pending.resolve({done: false, value: chunk})
    } else {
      this.#chunks.push(chunk)
    }
  }

  close(): void {
    this.#closed = true
    const pending = this.#pending
    this.#pending = undefined
    pending?.resolve({done: true})
  }

  fail(error: unknown): void {
    this.#failure = {error}
    const pending = this.#pending
    this.#pending = undefined
    pending?.reject(error)
  }

  read(): Promise<ReadResult> {
    const chunk = this.#chunks.shift()
    if (chunk) return Promise.resolve({done: false, value: chunk})
    if (this.#failure) return Promise.reject(this.#failure.error)
    if (this.#closed) return Promise.resolve({done: true})
    return new Promise((resolve, reject) => {
      this.#pending = {resolve, reject}
    })
  }

  cancel(): Promise<void> {
    this.#onCancel()
    return Promise.resolve()
  }
}

function abortError(): Error {
  const error = new Error('The operation was aborted.')
  error.name = 'AbortError'
  return error
}

/**
 * A `fetch` for React Native, whose own `fetch()` buffers the whole response before resolving -
 * which a stream that never ends never does.
 *
 * React Native's `XMLHttpRequest` does report data as it arrives, as an ever-growing
 * `responseText` with a `readystatechange` event per chunk. This hands each new part of it to the
 * response body as it comes in, encoded back to UTF-8 so it can be read like any other body.
 *
 * Note that `responseText` holds everything received over the lifetime of the request, so memory
 * use grows with the amount of data sent on a single connection. Reconnects start over.
 *
 * @param url - The URL to request
 * @param init - The request options `EventSource` passes
 * @returns A promise for the response, which resolves as soon as the headers are in
 * @internal
 */
export const xhrFetch: FetchLike = (url, init) =>
  new Promise<FetchLikeResponse>((resolve, reject) => {
    const Xhr: unknown = Reflect.get(globalThis, 'XMLHttpRequest')
    if (!isXhrConstructor(Xhr)) {
      reject(new TypeError('XMLHttpRequest is not available in this environment'))
      return
    }

    const signal: AbortSignal | undefined = init.signal
    if (signal?.aborted) {
      reject(abortError())
      return
    }

    const href = `${url}`
    const xhr = new Xhr()
    const encoder = new TextEncoder()
    let body: BodyReader | undefined
    let received = 0
    let settled = false

    const settle = () => {
      settled = true
      signal?.removeEventListener('abort', abort)
      xhr.onreadystatechange = null
      xhr.onload = null
      xhr.onerror = null
      xhr.ontimeout = null
    }

    const fail = (error: unknown) => {
      if (settled) return
      settle()
      if (body) {
        body.fail(error)
      } else {
        reject(error)
      }
    }

    const abort = () => {
      fail(abortError())
      xhr.abort()
    }

    const respond = (): BodyReader => {
      if (body) return body
      const reader = new BodyReader(abort)
      body = reader
      const responseUrl = xhr.responseURL || href
      resolve({
        status: xhr.status,
        url: responseUrl,
        redirected: responseUrl !== href,
        headers: {get: (name) => xhr.getResponseHeader(name)},
        body: {getReader: () => reader},
      })
      return reader
    }

    const flush = (reader: BodyReader) => {
      const text = xhr.responseText
      if (text.length > received) {
        reader.push(encoder.encode(text.slice(received)))
        received = text.length
      }
    }

    xhr.onreadystatechange = () => {
      // Completion is handled by `onload`/`onerror` instead: on an error, React Native replaces
      // `responseText` with the error message, which must not be mistaken for more data.
      const state = xhr.readyState
      if (state === HEADERS_RECEIVED || state === LOADING) {
        const reader = respond()
        if (state === LOADING) flush(reader)
      }
    }

    xhr.onload = () => {
      const reader = respond()
      flush(reader)
      settle()
      reader.close()
    }

    xhr.onerror = xhr.ontimeout = () => {
      // React Native puts the native error description in `responseText`, browsers leave it empty
      fail(new TypeError(xhr.responseText || 'Network request failed'))
    }

    xhr.open('GET', href)
    for (const [name, value] of Object.entries(init.headers)) {
      xhr.setRequestHeader(name, value)
    }

    // Mirrors React Native's own `fetch()`, which leaves `withCredentials` at the default for
    // anything other than an explicit `include` or `omit`.
    if (init.credentials === 'include') {
      xhr.withCredentials = true
    } else if (init.credentials === 'omit') {
      xhr.withCredentials = false
    }

    signal?.addEventListener('abort', abort)

    // The handlers have to be in place before `send()`: React Native only streams `responseText`
    // updates to requests that listen for them.
    xhr.send()
  })
