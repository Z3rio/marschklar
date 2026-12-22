/** Libraries ask for these. The app needs none of them, so they are removed from the merged manifest. */
export const BLOCKED_PERMISSIONS = [
  'INTERNET',
  // Asked for by expo-secure-store, which we use without fingerprint or face.
  'USE_BIOMETRIC',
  'USE_FINGERPRINT',
  'ACCESS_NETWORK_STATE',
  'ACCESS_WIFI_STATE',
  'ACCESS_COARSE_LOCATION',
  'ACCESS_FINE_LOCATION',
  'READ_EXTERNAL_STORAGE',
  'WRITE_EXTERNAL_STORAGE',
  'RECORD_AUDIO',
  'MODIFY_AUDIO_SETTINGS',
  'FOREGROUND_SERVICE',
  'FOREGROUND_SERVICE_MEDIA_PLAYBACK',
  'POST_NOTIFICATIONS',
  'SYSTEM_ALERT_WINDOW',
  'VIBRATE',
  'WAKE_LOCK',
].map((p) => `android.permission.${p}`);
