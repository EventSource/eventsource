/**
 * Entry point for React Native, picked by Metro through the `react-native` export condition.
 *
 * Exports the same API as the main entry point. The differences are all internal:
 *
 * - `EventSource` defaults to an `XMLHttpRequest`-based `fetch`, since React Native's own `fetch`
 *   does not stream response bodies. Passing `fetch` still overrides it.
 * - The build injects `./shims.ts` in place of the `Event`, `EventTarget`, `MessageEvent` and
 *   `TextDecoder` globals, for the React Native and Hermes versions that lack them. This module
 *   is only correct as built - see `scripts/buildReactNative.ts`.
 */
import {EventSource as BaseEventSource, type EventSourceConstructor} from '../EventSource.ts'
import type {EventSourceInit} from '../types.ts'
import {xhrFetch} from './fetch.ts'

export {ErrorEvent} from '../errors.ts'
export type {EventSourceConstructor} from '../EventSource.ts'
export type * from '../types.ts'

/** @public */
export type EventSource = BaseEventSource

class ReactNativeEventSource extends BaseEventSource {
  constructor(url: string | URL, eventSourceInitDict?: EventSourceInit) {
    super(
      url,
      eventSourceInitDict?.fetch ? eventSourceInitDict : {...eventSourceInitDict, fetch: xhrFetch},
    )
  }
}

// Restore the public name, and repeat the feature-detection symbol as an own property: static
// members are inherited through the prototype chain, but `getOwnPropertySymbols()` and similar
// would not see it on a subclass.
Object.defineProperty(ReactNativeEventSource, 'name', {value: 'EventSource'})
Object.defineProperty(ReactNativeEventSource, Symbol.for('eventsource.supports-fetch-override'), {
  value: true,
  writable: false,
  configurable: false,
  enumerable: false,
})

/**
 * An `EventSource` instance opens a persistent connection to an HTTP server, which sends events
 * in `text/event-stream` format. The connection remains open until closed by calling `.close()`.
 *
 * @public
 */
export const EventSource: EventSourceConstructor = ReactNativeEventSource
