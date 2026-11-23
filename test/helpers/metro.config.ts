import {resolve} from 'node:path'

import type {MetroConfig} from '@react-native/metro-config'

const testDir = resolve(import.meta.dirname, '..')
const reactNativeEntry = resolve(import.meta.dirname, '../../dist/react-native.js')

/**
 * Metro config for the React Native suite. Points the suite's `../src/index.ts` import at the
 * built React Native entry point - the file an app gets through the `react-native` export
 * condition. The entry can't be bundled from source, since it only works once
 * `scripts/buildReactNative.ts` has injected the shims, so run `npm run build` first.
 */
const config: MetroConfig = {
  resolver: {
    resolveRequest(context, moduleName, platform) {
      if (moduleName === '../src/index.ts' && context.originModulePath.startsWith(testDir)) {
        return {type: 'sourceFile', filePath: reactNativeEntry}
      }
      return context.resolveRequest(context, moduleName, platform)
    },
  },
}

export default config
