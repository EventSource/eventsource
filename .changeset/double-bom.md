---
'eventsource': patch
---

Strip only one leading byte order mark from the stream, as the spec requires. A stream that starts with two no longer has both removed, so its first line is ignored instead of read.
