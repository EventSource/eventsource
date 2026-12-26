# 📓 Changelog

## 5.1.9

### Patch Changes

- [#403](https://github.com/EventSource/eventsource/pull/403) [`d6c979c`](https://github.com/EventSource/eventsource/commit/d6c979cc36ddda547ff32741b0050b671c529e3b) Thanks [@pacocartones](https://github.com/pacocartones)! - Fire an `error` event and reconnect when a custom `fetch()` aborts its own request, for example on a connection timeout. Such an abort used to be ignored, so the connection stayed in `CONNECTING` (or `OPEN`, when the stream was cut) with no event and no retry. Aborts from `close()` are still silent.

- [#409](https://github.com/EventSource/eventsource/pull/409) [`bf76f81`](https://github.com/EventSource/eventsource/commit/bf76f814623ff45739f63f4559f3d1e189f4d1a4) Thanks [@musaaak](https://github.com/musaaak)! - Emit an `error` event and retry when a custom `fetch` throws synchronously, just as when it returns a rejected promise.

## 5.1.8

### Patch Changes

- [#401](https://github.com/EventSource/eventsource/pull/401) [`c68ab76`](https://github.com/EventSource/eventsource/commit/c68ab7624efc8a55244c4e1abea2285a019d8a20) Thanks [@pacocartones](https://github.com/pacocartones)! - Strip only one leading byte order mark from the stream, as the spec requires. A stream that starts with two no longer has both removed, so its first line is ignored instead of read.

- [#410](https://github.com/EventSource/eventsource/pull/410) [`077377c`](https://github.com/EventSource/eventsource/commit/077377c5841c5ab73a76606d3ce90c3a05e8b2f1) Thanks [@renovate](https://github.com/apps/renovate)! - Update `eventsource-parser` to `^4.1.4`.

## 5.1.7

### Patch Changes

- [#393](https://github.com/EventSource/eventsource/pull/393) [`7cf1798`](https://github.com/EventSource/eventsource/commit/7cf1798d339fea16c3e2992d252b32b5d1799b2d) Thanks [@ofri-peretz](https://github.com/ofri-peretz)! - Fix a stack overflow when `fetch()` rejects with an error whose `cause` chain loops back on itself. The `error` event now fires and the connection reconnects as usual.

## 5.1.6

### Patch Changes

- [#392](https://github.com/EventSource/eventsource/pull/392) [`2950df9`](https://github.com/EventSource/eventsource/commit/2950df9622c04b0e8a6bfd86da1f299a35280cb0) Thanks [@feliciovcm](https://github.com/feliciovcm)! - Clamp the server-sent `retry` value to the maximum timer delay, so a very large value no longer causes a reconnect attempt every millisecond

- [#396](https://github.com/EventSource/eventsource/pull/396) [`283c425`](https://github.com/EventSource/eventsource/commit/283c425f4a316ff2c1d8d1a20060d693cece45eb) Thanks [@mayankdhingra02](https://github.com/mayankdhingra02)! - Ignore responses that arrive after `close()`, including invalid responses that would otherwise emit an error.

## 5.1.5

### Patch Changes

- [#376](https://github.com/EventSource/eventsource/pull/376) [`0ce156b`](https://github.com/EventSource/eventsource/commit/0ce156b480c64354f175342ae92ec0cdbb8fdc20) Thanks [@renovate](https://github.com/apps/renovate)! - Update `eventsource-parser` to `^4.1.3`.

## 5.1.4

### Patch Changes

- [#372](https://github.com/EventSource/eventsource/pull/372) [`0769591`](https://github.com/EventSource/eventsource/commit/07695914c127a936c3f3de3374d9e10dd1ce1e55) Thanks [@edsonsims](https://github.com/edsonsims)! - Copy URL objects during construction so later caller mutations do not change the exposed URL or reconnection target.

## 5.1.3

### Patch Changes

- [#369](https://github.com/EventSource/eventsource/pull/369) [`d3fe0d3`](https://github.com/EventSource/eventsource/commit/d3fe0d3bd40cf0bf3e34f634d9d93441c486110f) Thanks [@rexxars](https://github.com/rexxars)! - Accept case variations of `text/event-stream` and reject different MIME subtypes such as `text/event-streaming`.

- [#370](https://github.com/EventSource/eventsource/pull/370) [`02634eb`](https://github.com/EventSource/eventsource/commit/02634eb9091e98b0b6e2a69dd39244b80fcd4dc5) Thanks [@rexxars](https://github.com/rexxars)! - Avoid double-encoding non-ASCII event IDs when reconnecting with Cloudflare Workers' native `fetch`.

- [#367](https://github.com/EventSource/eventsource/pull/367) [`fd62d79`](https://github.com/EventSource/eventsource/commit/fd62d79007e842bbc852228aa28ef628d78f49a4) Thanks [@OsamaAnsar](https://github.com/OsamaAnsar)! - Fixed `Last-Event-ID` not being sent as UTF-8 on reconnect

  The event ID was passed to `fetch()` as a plain string header value, but header values are byte strings. An ID containing a character above U+00FF, eg `€`, made `fetch()` throw a `TypeError` on every reconnect attempt, so the connection was never re-established. An ID with characters in the U+0080 to U+00FF range, eg `é`, was sent as a single Latin-1 byte instead of its UTF-8 encoding. The header now carries the UTF-8 bytes of the ID, as the specification requires.

## 5.1.2

### Patch Changes

- [#363](https://github.com/EventSource/eventsource/pull/363) [`c4d6b9a`](https://github.com/EventSource/eventsource/commit/c4d6b9a98580225d34ebf6887564a7d7b7eaa3c7) Thanks [@brennanbutler01](https://github.com/brennanbutler01)! - Abort the underlying request when a response fails EventSource validation.

- [#362](https://github.com/EventSource/eventsource/pull/362) [`627eb17`](https://github.com/EventSource/eventsource/commit/627eb17b4ff2a71ee466453f08fd0dc7989ca1ad) Thanks [@brennanbutler01](https://github.com/brennanbutler01)! - Stop dispatching buffered messages when an event listener closes the connection.

## 5.1.1

### Patch Changes

- [#358](https://github.com/EventSource/eventsource/pull/358) [`de3c0ae`](https://github.com/EventSource/eventsource/commit/de3c0ae75bfffea4f5862950c386b3ddd6e3e64c) Thanks [@pacocartones](https://github.com/pacocartones)! - Fixed `MessageEvent.lastEventId` being empty when a message omits the id field

  The `lastEventId` attribute is the last event ID string of the event source, so an explicit `id` field persists until another one replaces it. Message events were dispatched with the current event's own `id` instead of that buffer, which left `lastEventId` empty on every event that omitted `id`, even though the buffer still held the earlier value and would have been sent as `Last-Event-ID` on reconnect.

- [`17a9772`](https://github.com/EventSource/eventsource/commit/17a97722ed3f06920e931b627b9ef86752be165f) Thanks [@rexxars](https://github.com/rexxars)! - Fixed ID-only event blocks not updating `MessageEvent.lastEventId` or `Last-Event-ID` on reconnect.

## 5.1.0

### Minor Changes

- [#355](https://github.com/EventSource/eventsource/pull/355) [`d8370e4`](https://github.com/EventSource/eventsource/commit/d8370e47cb0a8f6e70e9e5e5a95e579a885faa69) Thanks [@rexxars](https://github.com/rexxars)! - Typed response body chunks as buffers instead of `unknown`

  `ReaderLike` typed chunks read off the response body as `unknown`, but they are handed to a `TextDecoder`, which only accepts buffers and throws on anything else. So a reader yielding anything else was never usable, and the type said otherwise. It also hid a type error in the client itself, which only surfaces when compiling against TypeScript's `dom` library: the node typings resolve the chunk to `any`, while the `dom` library resolves it to `{}`.

  Chunks are now typed as `Uint8Array | DataView | ArrayBuffer`, which is what both the node and DOM typings accept, and which every `fetch()` implementation yields. Nothing changes at runtime.

  If you pass a custom `fetch()` that returns a hand-rolled body, and your reader's chunk type is wider than the above, eg `unknown` or `any`, it will no longer be assignable. Returning a real `Response`, or a reader that yields `Uint8Array` chunks, is unaffected.

- [#355](https://github.com/EventSource/eventsource/pull/355) [`008f07e`](https://github.com/EventSource/eventsource/commit/008f07e0f75599837964e218536ef9ee10accd11) Thanks [@rexxars](https://github.com/rexxars)! - Declared the `this` type for the `onerror`, `onmessage` and `onopen` properties

  `addEventListener()` already declared that listeners are called with the EventSource instance as `this`, but the `on*` properties did not, so `this` was an implicit `any` in handlers assigned to them (an error under `noImplicitThis`). They now match `addEventListener()` and the native `EventSource`:

  ```ts
  eventSource.onmessage = function (event) {
    console.log(this.url, event.data) // `this` is now typed
  }
  ```

  Handlers that declare an incompatible `this`, eg an unbound class method typed with `this: MyClass`, will now be rejected where they were previously accepted. Arrow functions and handlers that ignore `this` are unaffected.

- [#355](https://github.com/EventSource/eventsource/pull/355) [`3512add`](https://github.com/EventSource/eventsource/commit/3512add8dc809a098155a7d47387821da91cb8e3) Thanks [@rexxars](https://github.com/rexxars)! - Made the exported `EventSource` type structural, so other implementations can satisfy it

  `EventSource` was exported as a class holding hard-private (`#`) fields, which makes TypeScript emit a `#private` brand into the declaration file and turns the exported type nominal. A consumer writing `function connect(es: EventSource)` against this package could not pass the native `EventSource`, a mock, or any other implementation, even when the shape matched exactly.

  The implementation class is now internal, and `EventSource` is exported as an `interface` plus a const holding the constructor. As a result:
  - The native `EventSource`, along with mocks and stubs, is assignable to the exported `EventSource` type
  - The exported value and `globalThis.EventSource` are interchangeable in both directions, which helps libraries that accept an EventSource implementation to construct
  - A new `EventSourceConstructor` type is exported for that case

  Nothing changes at runtime: `new EventSource(...)`, `instanceof`, subclassing, the readyState statics, `EventSource.name`, inspected output and the `eventsource.supports-fetch-override` symbol all behave as before, and the internal state is still held in real `#private` fields.

### Patch Changes

- [#357](https://github.com/EventSource/eventsource/pull/357) [`8e5c691`](https://github.com/EventSource/eventsource/commit/8e5c691c88b625a0f6d661d4b3bc6b756737d085) Thanks [@rexxars](https://github.com/rexxars)! - Fixed `origin` and `lastEventId` being empty on Cloudflare Workers

  workerd accepts `data` from the `MessageEvent` constructor's init dictionary but silently drops `origin` and `lastEventId`, so message events dispatched on Cloudflare Workers arrived with `origin` set to `null` and `lastEventId` to an empty string. Both are now assigned explicitly when the constructor did not take them, which leaves every other runtime untouched.

## 5.0.0

### Major Changes

- [#349](https://github.com/EventSource/eventsource/pull/349) [`b195e70`](https://github.com/EventSource/eventsource/commit/b195e70a5f54548eba80b067e0937fb1d37b8c85) Thanks [@rexxars](https://github.com/rexxars)! - - **BREAKING CHANGE:** The client now fails the connection, emitting an error without reconnecting, if the parser buffers 100 MB without receiving a valid, complete EventSource line. Configure a different limit with `maxBufferSize`; ideally, servers should emit smaller chunks or newlines more frequently.
  - **BREAKING CHANGE:** Node.js 22.12 or later is now required. Older Node.js versions may still work, but are not supported or guaranteed going forward because Node.js 20 is out of LTS.
  - **BREAKING CHANGE:** The separate CommonJS variant is no longer published. Node.js 22.12 and later transparently supports `require()` of ESM, so most CommonJS consumers should continue to work. This removes the dual-package hazard.
  - **BREAKING CHANGE:** Chrome versions before 84, Safari before 15, Firefox before 105, Edge before 84, and JavaScript environments without private fields, methods, and accessors are no longer supported.
  - **BREAKING CHANGE:** When both an `on*` property handler and an `addEventListener()` listener are registered for the same event, they now run in registration order instead of always running the `on*` handler first. Code that relied on the old order can observe a different callback sequence.
  - Unref reconnection timers where the runtime supports it, so pending reconnects do not keep the process alive.

## 4.1.1

### Patch Changes

- [#351](https://github.com/EventSource/eventsource/pull/351) [`6127f40`](https://github.com/EventSource/eventsource/commit/6127f40c8dc2007329a99531343e0d438f5066fd) Thanks [@rexxars](https://github.com/rexxars)! - Allow a `value` of any type in `ReaderLike` done-results. TypeScript 5.9's DOM lib types `ReadableStreamDefaultReader.read()`'s done-result as `{done: true, value: T | undefined}`, so a custom `fetch` returning a `Response`-shaped body no longer satisfied `FetchLikeResponse` on TypeScript 5.9 and newer, forcing consumers to hand-wrap the reader.

## [4.1.0](https://github.com/EventSource/eventsource/compare/v4.0.0...v4.1.0) (2025-11-19)

### Features

- declare fetch override support symbol on class ([5575122](https://github.com/EventSource/eventsource/commit/557512235ce4ffa6386919cf8cac975e021ca848))

## [4.0.0](https://github.com/EventSource/eventsource/compare/v3.0.7...v4.0.0) (2025-05-13)

### ⚠ BREAKING CHANGES

- `FetchLikeInit` is now removed. Use
  `EventSourceFetchInit`.
- Drop support for Node.js v18, as it is end-of-life.

### Features

- require node.js v20 or higher ([91a3a48](https://github.com/EventSource/eventsource/commit/91a3a486fbc73e2299fc23ef376552b4de662144))

### Bug Fixes

- drop `FetchLikeInit` type. Use `EventSourceFetchInit` instead. ([6786e46](https://github.com/EventSource/eventsource/commit/6786e467bb7d99281b42348f869006caefb33b7f))

## [3.0.7](https://github.com/EventSource/eventsource/compare/v3.0.6...v3.0.7) (2025-05-09)

### Bug Fixes

- mark fetch init properties required in typings ([1282872](https://github.com/EventSource/eventsource/commit/12828720c73c6df0561dd4b0f4d37dc7a3ddd59f))

## [3.0.6](https://github.com/EventSource/eventsource/compare/v3.0.5...v3.0.6) (2025-03-27)

### Bug Fixes

- upgrade parser to latest version, improving performance ([59a5ddd](https://github.com/EventSource/eventsource/commit/59a5ddd135da957456ab93e72fd65a87a9578204))

## [3.0.5](https://github.com/EventSource/eventsource/compare/v3.0.4...v3.0.5) (2025-01-28)

### Bug Fixes

- include `message` and `code` on errors when logging in node.js and deno ([f2596b3](https://github.com/EventSource/eventsource/commit/f2596b34de972db0c979651173ab9dc37d3ad1a6))

## [3.0.4](https://github.com/EventSource/eventsource/compare/v3.0.3...v3.0.4) (2025-01-28)

### Bug Fixes

- ensure `message` is set on ErrorEvent on network errors ([d1dc711](https://github.com/EventSource/eventsource/commit/d1dc71170750112e7e0d33cafd4aa4e0ab3c536c))

## [3.0.3](https://github.com/EventSource/eventsource/compare/v3.0.2...v3.0.3) (2025-01-27)

### Bug Fixes

- bundle event listener typings ([2c51349](https://github.com/EventSource/eventsource/commit/2c51349fc239f69e4333e92bfe0cd783881ed290))

## [3.0.2](https://github.com/EventSource/eventsource/compare/v3.0.1...v3.0.2) (2024-12-13)

### Bug Fixes

- reference possibly missing event typings ([d3b6849](https://github.com/EventSource/eventsource/commit/d3b684996f9653ebe59454cef7e8437c0a31c9b8))

## [3.0.1](https://github.com/EventSource/eventsource/compare/v3.0.0...v3.0.1) (2024-12-07)

### Bug Fixes

- run build prior to publishing ([f86df19](https://github.com/EventSource/eventsource/commit/f86df19333b0e4f06a20d79458d52a2b57265e74))

## [3.0.0](https://github.com/EventSource/eventsource/compare/v2.0.2...v3.0.0) (2024-12-07)

### ⚠ BREAKING CHANGES

- Drop support for Node.js versions below v18
- The module now uses a named export instead of a default export.
- UMD bundle dropped. Use a bundler.
- `headers` in init dict dropped, pass a custom `fetch` function instead.
- HTTP/HTTPS proxy support dropped. Pass a custom `fetch` function instead.
- `https.*` options dropped. Pass a custom `fetch` function that provides an agent/dispatcher instead.
- New default reconnect delay: 3 seconds instead of 1 second.
- Reconnecting after a redirect will now always use the original URL, even if the status code was HTTP 307.

### Features

- modernize - use `fetch`, WebStreams, TypeScript, ESM ([#330](https://github.com/EventSource/eventsource/issues/330)) ([40655f7](https://github.com/EventSource/eventsource/commit/40655f7c418b8fff274e471c47f5fd2acd056318))

### Bug Fixes

- `dispatchEvent` now emits entire event object ([eb430c0](https://github.com/EventSource/eventsource/commit/eb430c0d70941956fb1042b946806c3adef94061))
- empty options no longer disable certificate checks ([372d387](https://github.com/EventSource/eventsource/commit/372d387b0ca0046e798f272bbe8f42a002103c3a))

## [2.0.2](https://github.com/EventSource/eventsource/compare/v2.0.1...v2.0.2) (2022-05-12)

### Bug Fixes

- strip sensitive headers on redirect to different origin ([10ee0c4](https://github.com/EventSource/eventsource/commit/10ee0c4881a6ba2fe65ec18ed195ac35889583c4))

## [2.0.1](https://github.com/EventSource/eventsource/compare/v2.0.0...v2.0.1) (2022-04-25)

### Bug Fixes

- Fix `URL is not a constructor` error for browser ([#268](https://github.com/EventSource/eventsource/pull/268) Ajinkya Rajput)

## [2.0.0](https://github.com/EventSource/eventsource/compare/v1.1.0...v2.0.0) (2022-03-02)

### ⚠ BREAKING CHANGES

- Node >= 12 now required ([#152](https://github.com/EventSource/eventsource/pull/152) @HonkingGoose)

### Bug Fixes

- Preallocate buffer size when reading data for increased performance with large messages ([#239](https://github.com/EventSource/eventsource/pull/239) Pau Freixes)
- Removed dependency on url-parser. Fixes [CVE-2022-0512](https://www.whitesourcesoftware.com/vulnerability-database/CVE-2022-0512) & [CVE-2022-0691](https://nvd.nist.gov/vuln/detail/CVE-2022-0691) ([#249](https://github.com/EventSource/eventsource/pull/249) Alex Hladin)

### Bug Fixes

- NPM download badge links to malware ([8954d63](https://github.com/EventSource/eventsource/commit/8954d633f0b222a79d1650b05f37e9d118c27ed5))

## [1.1.2](https://github.com/EventSource/eventsource/compare/v1.1.1...v1.1.2) (2022-06-08)

### Features

- Inline origin resolution, drops `original` dependency ([#281](https://github.com/EventSource/eventsource/pull/281) Espen Hovlandsdal)

## [1.1.1](https://github.com/EventSource/eventsource/compare/v1.1.0...v1.1.1) (2022-05-11)

### Bug Fixes

- Do not include authorization and cookie headers on redirect to different origin ([#273](https://github.com/EventSource/eventsource/pull/273) Espen Hovlandsdal)

## [1.1.0](https://github.com/EventSource/eventsource/compare/v1.0.7...v1.1.0) (2021-03-18)

### Features

- Improve performance for large messages across many chunks ([#130](https://github.com/EventSource/eventsource/pull/130) Trent Willis)
- Add `createConnection` option for http or https requests ([#120](https://github.com/EventSource/eventsource/pull/120) Vasily Lavrov)
- Support HTTP 302 redirects ([#116](https://github.com/EventSource/eventsource/pull/116) Ryan Bonte)

### Bug Fixes

- Prevent sequential errors from attempting multiple reconnections ([#125](https://github.com/EventSource/eventsource/pull/125) David Patty)
- Add `new` to correct test ([#111](https://github.com/EventSource/eventsource/pull/101) Stéphane Alnet)
- Fix reconnections attempts now happen more than once ([#136](https://github.com/EventSource/eventsource/pull/136) Icy Fish)

## [1.0.7](https://github.com/EventSource/eventsource/compare/v1.0.6...v1.0.7) (2018-08-27)

### Features

- Add dispatchEvent to EventSource ([#101](https://github.com/EventSource/eventsource/pull/101) Ali Afroozeh)
- Added `checkServerIdentity` option ([#104](https://github.com/EventSource/eventsource/pull/104) cintolas)
- Surface request error message ([#107](https://github.com/EventSource/eventsource/pull/107) RasPhilCo)

## [1.0.6](https://github.com/EventSource/eventsource/compare/v1.0.5...v1.0.6) (2018-08-23)

### Bug Fixes

- Fix issue where a unicode sequence split in two chunks would lead to invalid messages ([#108](https://github.com/EventSource/eventsource/pull/108) Espen Hovlandsdal)

## [1.0.5](https://github.com/EventSource/eventsource/compare/v1.0.4...v1.0.5) (2017-07-18)

### Bug Fixes

- Check for `window` existing before polyfilling. ([#80](https://github.com/EventSource/eventsource/pull/80) Neftaly Hernandez)

## [1.0.4](https://github.com/EventSource/eventsource/compare/v1.0.2...v1.0.4) (2017-06-19)

### Bug Fixes

- Pass withCredentials on to the XHR. ([#79](https://github.com/EventSource/eventsource/pull/79) Ken Mayer)

## [1.0.2](https://github.com/EventSource/eventsource/compare/v1.0.1...v1.0.2) (2017-05-28)

### Bug Fixes

- Fix proxy not working when proxy and target URL uses different protocols. ([#76](https://github.com/EventSource/eventsource/pull/76) Espen Hovlandsdal)
- Make `close()` a prototype method instead of an instance method. ([#77](https://github.com/EventSource/eventsource/pull/77) Espen Hovlandsdal)

## [1.0.1](https://github.com/EventSource/eventsource/compare/v1.0.0...v1.0.1) (2017-05-10)

### Bug Fixes

- Reconnect if server responds with HTTP 500, 502, 503 or 504. ([#74](https://github.com/EventSource/eventsource/pull/74) Vykintas Narmontas)

## [1.0.0](https://github.com/EventSource/eventsource/compare/v0.2.3...v1.0.0) (2017-04-17)

### Features

- Add missing `removeEventListener`-method. ([#51](https://github.com/EventSource/eventsource/pull/51) Yucheng Tu / Espen Hovlandsdal)
- Add ability to customize https options. ([#53](https://github.com/EventSource/eventsource/pull/53) Rafael Alfaro)
- Add readyState constants to EventSource instances. ([#66](https://github.com/EventSource/eventsource/pull/66) Espen Hovlandsdal)

### Bug Fixes

- Fix EventSource reconnecting on non-200 responses. ([af84476](https://github.com/EventSource/eventsource/commit/af84476b519a01e61b8c80727261df52ae40022c) Espen Hovlandsdal)

## [0.2.3](https://github.com/EventSource/eventsource/compare/v0.2.2...v0.2.3) (2017-04-17)

### Bug Fixes

- Fix `onConnectionClosed` firing multiple times resulting in multiple connections. ([#61](https://github.com/EventSource/eventsource/pull/61) Phil Strong / Duncan Wong)

### Reverts

- Revert "Protects against multiple connects" ([3887a4a](https://github.com/EventSource/eventsource/commit/3887a4af701c3ec307d5866f26eb442433d43fda))

## [0.2.2](https://github.com/EventSource/eventsource/compare/v0.2.1...v0.2.2) (2017-02-28)

### Bug Fixes

- Don't include test files in npm package. ([#56](https://github.com/EventSource/eventsource/pull/56) eanplatter)

## [0.2.1](https://github.com/EventSource/eventsource/compare/v0.2.0...v0.2.1) (2016-02-28)

### Features

- Add http/https proxy function. ([#46](https://github.com/EventSource/eventsource/pull/46) Eric Lu)
- Drop support for Node 0.10.x and older (Aslak Hellesøy).

### Bug Fixes

- Fix `close()` for polyfill. ([#52](https://github.com/EventSource/eventsource/pull/52) brian-medendorp)
- Fix reconnect for polyfill. Only disable reconnect when server status is 204. (Aslak Hellesøy).

## [0.2.0](https://github.com/EventSource/eventsource/compare/v0.1.6...v0.2.0) (2016-02-11)

### Features

- Renamed repository to `eventsource` (since it's not just Node, but also browser polyfill). (Aslak Hellesøy).
- Compatibility with webpack/browserify. ([#44](https://github.com/EventSource/eventsource/pull/44) Adriano Raiano).

## [0.1.6](https://github.com/EventSource/eventsource/compare/v0.1.5...v0.1.6) (2015-02-09)

### Bug Fixes

- Ignore headers without a value. ([#41](https://github.com/EventSource/eventsource/issues/41), [#43](https://github.com/EventSource/eventsource/pull/43) Adriano Raiano)

## [0.1.5](https://github.com/EventSource/eventsource/compare/v0.1.4...v0.1.5) (2015-02-08)

### Features

- Refactor tests to support Node.js 0.12.0 and Io.js 1.1.0. (Aslak Hellesøy)

## [0.1.4](https://github.com/EventSource/eventsource/compare/v0.1.3...v0.1.4) (2014-10-31)

### Features

- Expose `status` property on `error` events. ([#40](https://github.com/EventSource/eventsource/pull/40) Adriano Raiano)

### Bug Fixes

- Added missing origin property. ([#39](https://github.com/EventSource/eventsource/pull/39), [#38](https://github.com/EventSource/eventsource/issues/38) Arnout Kazemier)

## [0.1.3](https://github.com/EventSource/eventsource/compare/v0.1.2...v0.1.3) (2014-09-17)

### Bug Fixes

- Made message properties enumerable. ([#37](https://github.com/EventSource/eventsource/pull/37) Golo Roden)

## [0.1.2](https://github.com/EventSource/eventsource/compare/v0.1.1...v0.1.2) (2014-08-07)

### Bug Fixes

- Blank lines not read. ([#35](https://github.com/EventSource/eventsource/issues/35), [#36](https://github.com/EventSource/eventsource/pull/36) Lesterpig)

## [0.1.1](https://github.com/EventSource/eventsource/compare/v0.1.0...v0.1.1) (2014-05-18)

### Bug Fixes

- Fix message type. ([#33](https://github.com/EventSource/eventsource/pull/33) Romain Gauthier)

## [0.1.0](https://github.com/EventSource/eventsource/compare/v0.0.10...v0.1.0) (2014-03-07)

### Bug Fixes

- High CPU usage by replacing Jison with port of WebKit's parser. ([#25](https://github.com/EventSource/eventsource/issues/25), [#32](https://github.com/EventSource/eventsource/pull/32), [#18](https://github.com/EventSource/eventsource/issues/18) qqueue)

## [0.0.10](https://github.com/EventSource/eventsource/compare/v0.0.9...v0.0.10) (2013-11-21)

### Features

- Provide `Event` argument on `open` and `error` event ([#30](https://github.com/EventSource/eventsource/issues/30), [#31](https://github.com/EventSource/eventsource/pull/31) Donghwan Kim)
- Expose `lastEventId` on messages. ([#28](https://github.com/EventSource/eventsource/pull/28) mbieser)

## [0.0.9](https://github.com/EventSource/eventsource/compare/v0.0.8...v0.0.9) (2013-10-24)

### Bug Fixes

- Old "last-event-id" used on reconnect ([#27](https://github.com/EventSource/eventsource/pull/27) Aslak Hellesøy)

## [0.0.8](https://github.com/EventSource/eventsource/compare/v0.0.7...v0.0.8) (2013-09-12)

### Features

- Allow unauthorized HTTPS connections by setting `rejectUnauthorized` to false. (Aslak Hellesøy)

### Bug Fixes

- EventSource still reconnected when closed ([#24](https://github.com/EventSource/eventsource/pull/24) FrozenCow)

## [0.0.7](https://github.com/EventSource/eventsource/compare/v0.0.6...v0.0.7) (2013-04-19)

### Features

- Explicitly raise an error when server returns http 403 and don't continue ([#20](https://github.com/EventSource/eventsource/pull/20) Scott Moak)
- Added ability to send custom http headers to server ([#21](https://github.com/EventSource/eventsource/pull/21), [#9](https://github.com/EventSource/eventsource/issues/9) Scott Moak)
- Switched from testing with Nodeunit to Mocha (Aslak Hellesøy)

### Bug Fixes

- Fix Unicode support to cope with Javascript Unicode size limitations ([#23](https://github.com/EventSource/eventsource/pull/23), [#22](https://github.com/EventSource/eventsource/issues/22) Devon Adkisson)
- Graceful handling of parse errors ([#19](https://github.com/EventSource/eventsource/issues/19) Aslak Hellesøy)

## [0.0.6](https://github.com/EventSource/eventsource/compare/v0.0.5...v0.0.6) (2013-01-24)

### Features

- Add Accept: text/event-stream header ([#17](https://github.com/EventSource/eventsource/pull/17) William Wicks)

## [0.0.5](https://github.com/EventSource/eventsource/compare/v0.0.4...v0.0.5) (2012-02-12)

### Features

- Add no-cache and https support ([#10](https://github.com/EventSource/eventsource/pull/10) Einar Otto Stangvik)
- Ensure that Last-Event-ID is sent to the server for reconnects, as defined in the spec ([#8](https://github.com/EventSource/eventsource/pull/8) Einar Otto Stangvik)
- Verify that CR and CRLF are accepted alongside LF ([#7](https://github.com/EventSource/eventsource/pull/7) Einar Otto Stangvik)
- Emit 'open' event ([#4](https://github.com/EventSource/eventsource/issues/4) Einar Otto Stangvik)

## [0.0.4](https://github.com/EventSource/eventsource/compare/v0.0.3...v0.0.4) (2012-02-10)

### Features

- Automatic reconnect every second if the server is down. Reconnect interval can be set with `reconnectInterval` (not in W3C spec). (Aslak Hellesøy)

## [0.0.3](https://github.com/EventSource/eventsource/compare/v0.0.2...v0.0.3) (2012-02-10)

### Features

- Jison based eventstream parser ([#2](https://github.com/EventSource/eventsource/pull/2) Einar Otto Stangvik)

## [0.0.2](https://github.com/EventSource/eventsource/compare/v0.0.1...v0.0.2) (2012-02-08)

### Features

- Use native EventListener (Aslak Hellesøy)

## 0.0.1 (2012-02-08)

### Features

- First release (Aslak Hellesøy)
