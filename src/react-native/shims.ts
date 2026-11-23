/**
 * Stand-ins for the `Event`, `EventTarget`, `MessageEvent` and `TextDecoder` globals the library
 * relies on, for React Native - where Hermes and React Native between them do not provide all of
 * them:
 *
 * - `Event` and `EventTarget` are globals from React Native 0.86. Earlier versions only have
 *   private implementations, used by their own DOM APIs.
 * - `MessageEvent` is not provided by any version.
 * - `TextDecoder` arrived in Hermes in late 2025, so only recent builds have it. Some apps
 *   install a polyfill for it that ignores or rejects `{stream: true}`.
 *
 * The React Native build is bundled with these injected in place of the globals (see
 * `scripts/buildReactNative.ts`), so they are only ever seen by this library and never installed
 * on `globalThis`. That is also why they only implement what `EventSource` and its listeners use,
 * rather than everything a general-purpose polyfill would need to.
 *
 * Each one defers to the runtime's own implementation when there is a usable one.
 *
 * @internal
 */

// `@types/node` declares these alongside its `Event` and `EventTarget` globals, but does not
// export them, so they are restated here in the same shape.
interface EventInit {
  bubbles?: boolean
  cancelable?: boolean
  composed?: boolean
}
type EventListener = (event: Event) => void
interface EventListenerObject {
  handleEvent(event: Event): void
}
interface AddEventListenerOptions extends EventListenerOptions {
  once?: boolean | undefined
  passive?: boolean | undefined
  signal?: AbortSignal | undefined
}

/**
 * Per-event dispatch state, kept off the event so that `EventTarget` can update it while the
 * matching properties stay read-only to listeners.
 */
interface DispatchState {
  target: EventTarget | null
  currentTarget: EventTarget | null
  dispatching: boolean
  canceled: boolean
  inPassiveListener: boolean
  stopPropagation: boolean
  stopImmediatePropagation: boolean
}

const dispatchStates = new WeakMap<Event, DispatchState>()

function getDispatchState(event: Event): DispatchState {
  const state = dispatchStates.get(event)
  if (!state) {
    throw new TypeError("Failed to execute 'dispatchEvent': parameter 1 is not of type 'Event'")
  }
  return state
}

/**
 * Minimal implementation of the DOM `Event` interface. Events here are only ever dispatched at a
 * single target - there is no tree to capture or bubble through - so the phase is either `NONE`
 * or `AT_TARGET`.
 */
class EventShim implements Event {
  static readonly NONE = 0
  static readonly CAPTURING_PHASE = 1
  static readonly AT_TARGET = 2
  static readonly BUBBLING_PHASE = 3

  readonly NONE = 0
  readonly CAPTURING_PHASE = 1
  readonly AT_TARGET = 2
  readonly BUBBLING_PHASE = 3

  readonly type: string
  readonly bubbles: boolean
  readonly cancelable: boolean
  readonly composed: boolean
  readonly timeStamp: number

  constructor(type: string, eventInitDict?: EventInit) {
    this.type = `${type}`
    this.bubbles = eventInitDict?.bubbles ?? false
    this.cancelable = eventInitDict?.cancelable ?? false
    this.composed = eventInitDict?.composed ?? false
    this.timeStamp = typeof performance === 'object' ? performance.now() : Date.now()
    dispatchStates.set(this, {
      target: null,
      currentTarget: null,
      dispatching: false,
      canceled: false,
      inPassiveListener: false,
      stopPropagation: false,
      stopImmediatePropagation: false,
    })
  }

  get isTrusted(): boolean {
    return false
  }

  get target(): EventTarget | null {
    return getDispatchState(this).target
  }

  get srcElement(): EventTarget | null {
    return this.target
  }

  get currentTarget(): EventTarget | null {
    return getDispatchState(this).currentTarget
  }

  get eventPhase(): 0 | 2 {
    return getDispatchState(this).dispatching ? 2 : 0
  }

  get defaultPrevented(): boolean {
    return getDispatchState(this).canceled
  }

  get returnValue(): boolean {
    return !this.defaultPrevented
  }
  set returnValue(value: boolean) {
    if (!value) this.preventDefault()
  }

  get cancelBubble(): boolean {
    return getDispatchState(this).stopPropagation
  }
  set cancelBubble(value: boolean) {
    if (value) this.stopPropagation()
  }

  composedPath(): [] | [EventTarget] {
    const {currentTarget} = getDispatchState(this)
    return currentTarget ? [currentTarget] : []
  }

  /** Legacy, and only meaningful before dispatch. Kept for interface compatibility. */
  initEvent(): void {}

  preventDefault(): void {
    const state = getDispatchState(this)
    if (this.cancelable && !state.inPassiveListener) {
      state.canceled = true
    }
  }

  stopPropagation(): void {
    getDispatchState(this).stopPropagation = true
  }

  stopImmediatePropagation(): void {
    const state = getDispatchState(this)
    state.stopPropagation = true
    state.stopImmediatePropagation = true
  }
}

interface Listener {
  callback: EventListener | EventListenerObject
  capture: boolean
  once: boolean
  passive: boolean
  removed: boolean
}

function getCapture(options: EventListenerOptions | boolean | undefined): boolean {
  return typeof options === 'boolean' ? options : Boolean(options?.capture)
}

/**
 * Minimal implementation of the DOM `EventTarget` interface. Supports the `capture`, `once`,
 * `passive` and `signal` listener options, listener objects with a `handleEvent` method, and
 * listeners being added or removed during dispatch.
 */
class EventTargetShim implements EventTarget {
  #listeners = new Map<string, Listener[]>()

  addEventListener(
    type: string,
    callback: EventListener | EventListenerObject | null,
    options?: AddEventListenerOptions | boolean,
  ): void {
    if (!callback) return

    const capture = getCapture(options)
    const flags = typeof options === 'object' ? options : undefined
    const signal = flags?.signal
    if (signal?.aborted) return

    let listeners = this.#listeners.get(type)
    if (!listeners) {
      listeners = []
      this.#listeners.set(type, listeners)
    }

    if (listeners.some((l) => l.callback === callback && l.capture === capture)) return

    listeners.push({
      callback,
      capture,
      once: Boolean(flags?.once),
      passive: Boolean(flags?.passive),
      removed: false,
    })

    signal?.addEventListener('abort', () => this.removeEventListener(type, callback, capture))
  }

  removeEventListener(
    type: string,
    callback: EventListener | EventListenerObject | null,
    options?: EventListenerOptions | boolean,
  ): void {
    const listeners = this.#listeners.get(type)
    if (!listeners || !callback) return

    const capture = getCapture(options)
    const index = listeners.findIndex((l) => l.callback === callback && l.capture === capture)
    const listener = listeners[index]
    if (!listener) return

    // A dispatch in progress iterates over a copy of the list, so flag the listener for it to skip
    listener.removed = true
    listeners.splice(index, 1)
  }

  dispatchEvent(event: Event): boolean {
    const state = getDispatchState(event)
    if (state.dispatching) {
      const error = new Error('The event is already being dispatched.')
      error.name = 'InvalidStateError'
      throw error
    }

    state.dispatching = true
    state.target = this
    state.currentTarget = this

    const listeners = this.#listeners.get(event.type)?.slice()
    if (listeners) {
      // [spec] At the target, listeners registered for capture run before the others.
      this.#invoke(event, state, listeners, true)
      this.#invoke(event, state, listeners, false)
    }

    state.dispatching = false
    state.currentTarget = null
    state.stopPropagation = false
    state.stopImmediatePropagation = false

    return !state.canceled
  }

  #invoke(event: Event, state: DispatchState, listeners: Listener[], capture: boolean): void {
    if (state.stopPropagation) return

    for (const listener of listeners) {
      if (listener.capture !== capture || listener.removed) continue

      if (listener.once) {
        this.removeEventListener(event.type, listener.callback, capture)
      }

      state.inPassiveListener = listener.passive
      try {
        const {callback} = listener
        if (typeof callback === 'function') {
          callback.call(this, event)
        } else {
          callback.handleEvent(event)
        }
      } catch (error) {
        // [spec] Report the exception, without interrupting the dispatch. React Native's own
        // `EventTarget` does the same.
        console.error(error)
      }
      state.inPassiveListener = false

      if (state.stopImmediatePropagation) return
    }
  }
}

const hasNativeEvents =
  typeof globalThis.EventTarget === 'function' && typeof globalThis.Event === 'function'

/**
 * The runtime's `Event` where it has both `Event` and `EventTarget`, otherwise the shim. The two
 * are always taken as a pair, since an `EventTarget` will only dispatch its own kind of `Event`.
 */
export const Event: typeof globalThis.Event = hasNativeEvents ? globalThis.Event : EventShim

/** The runtime's `EventTarget` where it has both `Event` and `EventTarget`, otherwise the shim. */
export const EventTarget: typeof globalThis.EventTarget = hasNativeEvents
  ? globalThis.EventTarget
  : EventTargetShim

/** The parts of `MessageEventInit` that `EventSource` passes. */
interface MessageEventShimInit extends EventInit {
  data?: unknown
  origin?: string
  lastEventId?: string
}

/** Minimal implementation of the DOM `MessageEvent` interface, on top of whichever `Event` is used. */
class MessageEventShim extends Event {
  readonly data: unknown
  readonly origin: string
  readonly lastEventId: string
  readonly source = null
  readonly ports: readonly never[] = []

  constructor(type: string, eventInitDict?: MessageEventShimInit) {
    super(type, eventInitDict)
    this.data = eventInitDict?.data ?? null
    this.origin = eventInitDict?.origin ?? ''
    this.lastEventId = eventInitDict?.lastEventId ?? ''
  }
}

/** The runtime's `MessageEvent`, if it also has the `Event` and `EventTarget` it goes with. */
export const MessageEvent: new (type: string, eventInitDict?: MessageEventShimInit) => Event =
  hasNativeEvents && typeof globalThis.MessageEvent === 'function'
    ? globalThis.MessageEvent
    : MessageEventShim

/** The parts of `TextDecoder` that `EventSource` uses. */
interface StreamingTextDecoder {
  decode(
    input?: Uint8Array | DataView | ArrayBuffer,
    options?: {stream?: boolean | undefined},
  ): string
}

const REPLACEMENT_CHARACTER = 0xfffd
const BYTE_ORDER_MARK = 0xfeff

/**
 * Streaming UTF-8 decoder, following the WHATWG Encoding standard's UTF-8 decoder: invalid and
 * truncated sequences become U+FFFD, and a leading byte order mark is dropped unless `ignoreBOM`
 * is enabled. Supports only what `EventSource` uses: UTF-8, non-fatal, `ignoreBOM` and `stream`.
 */
class TextDecoderShim implements StreamingTextDecoder {
  readonly encoding = 'utf-8'
  readonly fatal = false
  readonly ignoreBOM: boolean

  #codePoint = 0
  #bytesNeeded = 0
  #bytesSeen = 0
  #lowerBoundary = 0x80
  #upperBoundary = 0xbf
  #bomSeen = false

  constructor(_label = 'utf-8', options?: {ignoreBOM?: boolean}) {
    this.ignoreBOM = options?.ignoreBOM ?? false
  }

  decode(
    input?: Uint8Array | DataView | ArrayBuffer,
    options?: {stream?: boolean | undefined},
  ): string {
    // [spec] Anything other than a buffer is a `TypeError`. Decoding it as empty instead would
    // leave a reader that keeps yielding non-buffers spinning forever.
    let bytes: Uint8Array
    if (input === undefined) {
      bytes = new Uint8Array(0)
    } else if (input instanceof ArrayBuffer) {
      bytes = new Uint8Array(input)
    } else if (ArrayBuffer.isView(input)) {
      bytes = new Uint8Array(input.buffer, input.byteOffset, input.byteLength)
    } else {
      throw new TypeError("Failed to execute 'decode': parameter 1 is not of type 'BufferSource'")
    }

    const codeUnits: number[] = []
    let output = ''
    const emit = (codePoint: number) => {
      if (!this.#bomSeen) {
        this.#bomSeen = true
        if (!this.ignoreBOM && codePoint === BYTE_ORDER_MARK) return
      }

      if (codePoint > 0xffff) {
        const offset = codePoint - 0x10000
        codeUnits.push(0xd800 + (offset >> 10), 0xdc00 + (offset & 0x3ff))
      } else {
        codeUnits.push(codePoint)
      }

      // Flush regularly to stay well clear of argument count limits in `fromCharCode`
      if (codeUnits.length >= 8192) {
        output += String.fromCharCode(...codeUnits)
        codeUnits.length = 0
      }
    }

    for (let i = 0; i < bytes.length; i++) {
      const byte = bytes[i] ?? 0

      if (this.#bytesNeeded === 0) {
        if (byte <= 0x7f) {
          emit(byte)
        } else if (byte >= 0xc2 && byte <= 0xdf) {
          this.#bytesNeeded = 1
          this.#codePoint = byte & 0x1f
        } else if (byte >= 0xe0 && byte <= 0xef) {
          if (byte === 0xe0) this.#lowerBoundary = 0xa0
          if (byte === 0xed) this.#upperBoundary = 0x9f
          this.#bytesNeeded = 2
          this.#codePoint = byte & 0xf
        } else if (byte >= 0xf0 && byte <= 0xf4) {
          if (byte === 0xf0) this.#lowerBoundary = 0x90
          if (byte === 0xf4) this.#upperBoundary = 0x8f
          this.#bytesNeeded = 3
          this.#codePoint = byte & 0x7
        } else {
          emit(REPLACEMENT_CHARACTER)
        }
        continue
      }

      if (byte < this.#lowerBoundary || byte > this.#upperBoundary) {
        // [spec] The sequence so far is invalid: emit a replacement character, and process this
        // byte again as the potential start of a new sequence.
        this.#resetSequence()
        emit(REPLACEMENT_CHARACTER)
        i--
        continue
      }

      this.#lowerBoundary = 0x80
      this.#upperBoundary = 0xbf
      this.#codePoint = (this.#codePoint << 6) | (byte & 0x3f)
      this.#bytesSeen++

      if (this.#bytesSeen === this.#bytesNeeded) {
        const codePoint = this.#codePoint
        this.#resetSequence()
        emit(codePoint)
      }
    }

    if (!options?.stream) {
      // [spec] A sequence cut short by the end of the stream is invalid
      if (this.#bytesNeeded !== 0) {
        this.#resetSequence()
        emit(REPLACEMENT_CHARACTER)
      }
      this.#bomSeen = false
    }

    return output + String.fromCharCode(...codeUnits)
  }

  #resetSequence() {
    this.#codePoint = 0
    this.#bytesNeeded = 0
    this.#bytesSeen = 0
    this.#lowerBoundary = 0x80
    this.#upperBoundary = 0xbf
  }
}

/**
 * Whether a `TextDecoder` implementation correctly decodes a character whose bytes are split
 * across several `decode()` calls, the way a network chunk boundary can split them. Polyfills
 * that ignore the `stream` option produce replacement characters here, and some throw instead.
 *
 * @param Decoder - The `TextDecoder` constructor to check
 * @returns `true` if the implementation streams correctly
 */
function decodesStreams(Decoder: typeof globalThis.TextDecoder): boolean {
  try {
    // U+1F600 is F0 9F 98 80 in UTF-8. Carry one byte over into the second call, then three
    // over into the last one.
    const decoder = new Decoder()
    const decoded =
      decoder.decode(new Uint8Array([0xf0]), {stream: true}) +
      decoder.decode(new Uint8Array([0x9f, 0x98]), {stream: true}) +
      decoder.decode(new Uint8Array([0x80]))
    return decoded === '\u{1f600}'
  } catch {
    return false
  }
}

/** The runtime's `TextDecoder` if it handles streamed input correctly, otherwise the shim. */
export const TextDecoder: new (
  label?: string,
  options?: {ignoreBOM?: boolean},
) => StreamingTextDecoder =
  typeof globalThis.TextDecoder === 'function' && decodesStreams(globalThis.TextDecoder)
    ? globalThis.TextDecoder
    : TextDecoderShim
