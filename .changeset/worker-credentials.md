---
'eventsource': patch
---

Respect `withCredentials` in the web workers of browsers. As in a page, `withCredentials: true` to another origin now needs a server that sends `Access-Control-Allow-Credentials: true` and the exact origin in `Access-Control-Allow-Origin`, not `*`. A custom `fetch` now gets `credentials` in every runtime.
