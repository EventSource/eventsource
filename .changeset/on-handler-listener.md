---
'eventsource': patch
---

Register one listener per `onopen`, `onmessage` and `onerror` handler, as the spec does. Assigning a new handler now keeps the position of the first assignment relative to `addEventListener` listeners, `removeEventListener` no longer removes a handler, the same function used as both a listener and a handler is called for each, a handler returning `false` cancels a cancelable event, and a value that is not a function, such as an object with `handleEvent`, is not called.
