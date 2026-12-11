---
'eventsource': patch
---

Fire an `error` event and reconnect when a custom `fetch()` aborts its own request, for example on a connection timeout. Such an abort used to be ignored, so the connection stayed in `CONNECTING` (or `OPEN`, when the stream was cut) with no event and no retry. Aborts from `close()` are still silent.
