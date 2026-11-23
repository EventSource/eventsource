import {resolve} from 'node:path'

import {build} from 'esbuild'

const BASE_DIR = resolve(import.meta.dirname, '..')

/**
 * Builds the React Native entry point (`dist/react-native.js`) as a single module.
 *
 * Bundled rather than compiled file-by-file like the rest of `dist`, so that `inject` can swap the
 * `Event`, `EventTarget`, `MessageEvent` and `TextDecoder` globals for the stand-ins in
 * `src/react-native/shims.ts` throughout the library code - without the library code changing,
 * and without touching the globals of the app it runs in. The main entry point is unaffected.
 *
 * `eventsource-parser` stays an import, resolved by the app's bundler like any other dependency.
 */
await build({
  absWorkingDir: BASE_DIR,
  entryPoints: ['src/react-native/index.ts'],
  outfile: 'dist/react-native.js',
  inject: ['src/react-native/shims.ts'],
  bundle: true,
  packages: 'external',
  format: 'esm',
  platform: 'neutral',
  target: 'es2023',
  sourcemap: true,
  logLevel: 'warning',
})
