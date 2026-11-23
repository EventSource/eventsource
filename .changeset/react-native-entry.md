---
'eventsource': minor
---

Add React Native support, through a separate build picked by the `react-native` export condition. It streams responses over `XMLHttpRequest` by default, and brings its own `Event`, `EventTarget`, `MessageEvent` and `TextDecoder` where React Native and Hermes lack them, without installing them as globals.
