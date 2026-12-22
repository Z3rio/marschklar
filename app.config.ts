import type { ExpoConfig } from 'expo/config';
import { BLOCKED_PERMISSIONS } from './src/privacy/androidPermissions.ts';

// Only the development build may reach the network, to load code from the computer.
// Anything built without APP_VARIANT=development is locked down.
const development = process.env.APP_VARIANT === 'development';
const id = development ? 'com.z3rio.marschklar.dev' : 'com.z3rio.marschklar';

const config: ExpoConfig = {
  name: development ? 'Marschklar dev' : 'Marschklar',
  slug: 'marschklar',
  scheme: 'marschklar',
  version: '0.1.0',
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  userInterfaceStyle: 'automatic',
  backgroundColor: '#0e1518',
  ios: {
    bundleIdentifier: id,
    supportsTablet: false,
    infoPlist: {
      CFBundleDevelopmentRegion: 'sv',
      ITSAppUsesNonExemptEncryption: false,
      ...(development
        ? {}
        : { NSAppTransportSecurity: { NSAllowsArbitraryLoads: false, NSAllowsLocalNetworking: false } }),
    },
  },
  android: {
    package: id,
    allowBackup: false,
    blockedPermissions: development ? [] : BLOCKED_PERMISSIONS,
    adaptiveIcon: {
      foregroundImage: './assets/images/icon-foreground.png',
      monochromeImage: './assets/images/icon-monochrome.png',
      backgroundImage: './assets/images/icon-background.png',
    },
  },
  plugins: [
    'expo-router',
    ['expo-audio', { microphonePermission: false, recordAudioAndroid: false, enableBackgroundPlayback: false }],
    ['expo-secure-store', { faceIDPermission: false, configureAndroidBackup: false }],
    ['expo-splash-screen', {
      image: './assets/images/splash.png',
      imageWidth: 220,
      backgroundColor: '#101d19',
      // Android 12 cuts the picture to a circle, so it gets the symbol without the name.
      android: { image: './assets/images/splash-android.png', imageWidth: 150 },
    }],
  ],
  experiments: { typedRoutes: true },
};

export default config;
