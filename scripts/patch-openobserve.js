const fs = require('fs');
const path = require('path');

const sourcesDir = path.join(
  __dirname,
  '..',
  'node_modules',
  '@openobserve',
  'mobile-react-native',
  'ios',
  'Sources',
);

const PATCH_MARKER = 'patch-openobserve.js';
const IMPORT_BLOCK = `// imported by scripts/${PATCH_MARKER}: the codegen -Swift.h declares methods with
// RCTPromiseResolveBlock / RCTPromiseRejectBlock typedefs, which live in
// React's RCTBridgeModule.h and are not otherwise visible to this .mm
// (React Native >= 0.87 with static frameworks).
#if __has_include(<React/RCTBridgeModule.h>)
#import <React/RCTBridgeModule.h>
#elif __has_include("React/RCTBridgeModule.h")
#import "React/RCTBridgeModule.h"
#elif __has_include("RCTBridgeModule.h")
#import "RCTBridgeModule.h"
#endif
`;

if (!fs.existsSync(sourcesDir)) {
  console.error(
    '[patch-openobserve] ios/Sources not found — @openobserve/mobile-react-native not installed? Skipping.'
  );
  process.exit(0);
}

const mmFiles = fs.readdirSync(sourcesDir).filter((f) => f.endsWith('.mm'));
if (mmFiles.length === 0) {
  console.error('[patch-openobserve] no .mm files found — package layout changed? Skipping.');
  process.exit(0);
}

let patched = 0;
for (const file of mmFiles) {
  const filePath = path.join(sourcesDir, file);
  const source = fs.readFileSync(filePath, 'utf8');

  if (source.includes(PATCH_MARKER)) continue;

  if (source.includes('RCTBridgeModule.h')) {
    continue;
  }

  fs.writeFileSync(filePath, IMPORT_BLOCK + source);
  patched++;
}

console.log(`[patch-openobserve] imported React/RCTBridgeModule.h into ${patched} .mm file(s)`);

const ktPath = path.join(sourcesDir, '..', '..', 'android', 'src', 'newarch', 'kotlin', 'com', 'openobserve', 'reactnative', 'O2Sdk.kt');

if (fs.existsSync(ktPath)) {
  const ktSource = fs.readFileSync(ktPath, 'utf8');
  const BROKEN = 'val currentActivity: Activity? = currentActivity';
  const FIXED = 'val currentActivity: Activity? = reactContext.currentActivity';

  if (ktSource.includes(BROKEN)) {
    fs.writeFileSync(ktPath, ktSource.replace(BROKEN, FIXED, 1));
    console.log('[patch-openobserve] fixed self-referential currentActivity in newarch O2Sdk.kt');
  }
} else {
  console.error('[patch-openobserve] newarch O2Sdk.kt not found — package layout changed? Skipping.');
}
