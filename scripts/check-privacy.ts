/**
 * Fails if anything could let the app talk to a network, read the location or collect data.
 *   node scripts/check-privacy.ts                      source, dependencies and configuration
 *   node scripts/check-privacy.ts --manifest <file>    also a merged AndroidManifest.xml
 *   node scripts/check-privacy.ts --apk <file>         also a finished APK (needs aapt2 in AAPT2)
 */
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BLOCKED_PERMISSIONS } from '../src/privacy/androidPermissions.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const problems: string[] = [];

// Every direct dependency is approved by hand. Adding one means editing this list in review.
const APPROVED = new Set([
  'expo', 'expo-asset', 'expo-audio', 'expo-clipboard', 'expo-constants', 'expo-file-system', 'expo-font', 'expo-keep-awake', 'expo-linking',
  'expo-router', 'expo-secure-store', 'expo-splash-screen', 'expo-status-bar', 'expo-system-ui', 'react', 'react-native',
  'react-native-safe-area-context', 'react-native-screens', 'react-native-svg',
]);
const FORBIDDEN_PACKAGE =
  /^(expo-(updates|location|insights|observe|notifications|tracking-transparency|network|contacts|camera|sensors|dev-client)|.*(sentry|firebase|analytics|amplitude|mixpanel|segment|posthog|bugsnag|crashlytics|datadog|revenuecat|appsflyer|onesignal|geolocation|netinfo|admob|google-mobile-ads).*|axios|ky|got|socket\.io-client)$/i;
const FORBIDDEN_CODE: [RegExp, string][] = [
  [/\bfetch\s*\(/, 'fetch'],
  [/\b(XMLHttpRequest|WebSocket|EventSource|sendBeacon)\b/, 'a network API'],
  [/from\s+['"]expo\/fetch['"]/, 'expo/fetch'],
  [/\b(downloadFileAsync|uploadAsync|createUploadTask|createDownloadTask)\b/, 'a file transfer'],
  [/\buri:\s*[`'"]https?:/, 'a remote file'],
  [/\b(geolocation|getCurrentPosition|watchPosition)\b/i, 'location'],
];
/** The one file that names the network APIs, because it switches them off. */
const EXEMPT = new Set(['src/privacy/noNetwork.ts']);

const files = (dir: string): string[] =>
  readdirSync(join(root, dir), { withFileTypes: true }).flatMap((f) =>
    f.isDirectory() ? files(join(dir, f.name)) : [join(root, dir, f.name)],
  );

for (const file of files('src').filter((f) => /\.[jt]sx?$/.test(f))) {
  const name = relative(root, file).replaceAll('\\', '/');
  if (EXEMPT.has(name)) continue;
  readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
    for (const [pattern, what] of FORBIDDEN_CODE) if (pattern.test(line)) problems.push(`${name}:${i + 1} uses ${what}`);
  });
}

const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
for (const name of Object.keys(pkg.dependencies)) if (!APPROVED.has(name)) problems.push(`package.json: ${name} is not approved`);
const lock = JSON.parse(readFileSync(join(root, 'package-lock.json'), 'utf8'));
for (const path of Object.keys(lock.packages)) {
  const name = path.split('node_modules/').pop()!;
  if (FORBIDDEN_PACKAGE.test(name)) problems.push(`package-lock.json: ${name} is forbidden`);
}

// The configuration as Expo resolves it, with every config plugin applied.
const env = { ...process.env };
delete env.APP_VARIANT;
const config = JSON.parse(
  execFileSync(process.execPath, [join(root, 'node_modules/expo/bin/cli'), 'config', '--type', 'introspect', '--json'], {
    cwd: root, env, encoding: 'utf8', maxBuffer: 1e8, stdio: ['ignore', 'pipe', 'ignore'],
  }),
);
if (config.android?.allowBackup !== false) problems.push('config: Android backup is not switched off');
for (const p of BLOCKED_PERMISSIONS)
  if (!config.android?.blockedPermissions?.includes(p)) problems.push(`config: ${p} is not blocked`);
const plist = config._internal?.modResults?.ios?.infoPlist ?? config.ios?.infoPlist ?? {};
for (const key of Object.keys(plist)) if (/UsageDescription$/.test(key)) problems.push(`config: iOS asks for ${key}`);
if (plist.UIBackgroundModes?.length) problems.push(`config: iOS background modes ${plist.UIBackgroundModes}`);
const ats = plist.NSAppTransportSecurity ?? {};
if (ats.NSAllowsArbitraryLoads !== false || ats.NSAllowsLocalNetworking !== false) problems.push('config: iOS transport security is loosened');

/** AndroidX adds this one. It is internal to the app and named after its identifier. */
const OWN_PERMISSION = `${config.android?.package}.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`;
const checkPermissions = (where: string, names: string[]) => {
  for (const n of names) if (n !== OWN_PERMISSION) problems.push(`${where}: asks for ${n}`);
};
const option = (name: string) => {
  const i = process.argv.indexOf(name);
  return i < 0 ? null : process.argv[i + 1]!;
};
const manifest = option('--manifest');
if (manifest) {
  const xml = readFileSync(manifest, 'utf8');
  checkPermissions('manifest', [...xml.matchAll(/<uses-permission[^>]*?android:name="([^"]+)"/g)].map((m) => m[1]!));
  if (!/android:allowBackup="false"/.test(xml)) problems.push('manifest: backup is not switched off');
}
const apk = option('--apk');
if (apk) {
  const out = execFileSync(process.env.AAPT2 ?? 'aapt2', ['dump', 'permissions', apk], { encoding: 'utf8' });
  checkPermissions('apk', [...out.matchAll(/^uses-permission[^:]*: name='([^']+)'/gm)].map((m) => m[1]!));
}

if (problems.length) {
  console.error(`Privacy check failed:\n${problems.map((p) => `  ${p}`).join('\n')}`);
  process.exit(1);
}
console.log(`Privacy check passed: source, dependencies, configuration${manifest ? ', merged manifest' : ''}${apk ? ', APK' : ''}.`);
