---
'eventsource': patch
---

Ignore responses that arrive after `close()`, including invalid responses that would otherwise emit an error.
