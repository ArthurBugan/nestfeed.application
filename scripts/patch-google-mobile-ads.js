const fs = require('fs');
const path = require('path');

const cppPath = path.join(
  __dirname,
  '..',
  'node_modules',
  'react-native-google-mobile-ads',
  'android',
  'generated',
  'jni',
  'RNGoogleMobileAdsSpec-generated.cpp',
);

if (!fs.existsSync(cppPath)) {
  console.error(
    '[patch-google-mobile-ads] generated JNI file not found — package not installed or layout changed? Skipping.'
  );
  process.exit(0);
}

const source = fs.readFileSync(cppPath, 'utf8');

if (!source.includes('cachedMethodId')) {
  console.log('[patch-google-mobile-ads] JNI codegen already in RN 0.89 shape, nothing to do');
  process.exit(0);
}

const patched = source
  .replace(/^[ \t]*static jmethodID cachedMethodId = nullptr;\r?\n/gm, '')
  .replace(/, args, count, cachedMethodId\)/g, ', args, count)');

if (patched.includes('cachedMethodId')) {
  console.error(
    '[patch-google-mobile-ads] unexpected cachedMethodId usage left after patching — codegen shape changed? Leaving file untouched.'
  );
  process.exit(0);
}

fs.writeFileSync(cppPath, patched);
const calls = (patched.match(/invokeJavaMethod\(/g) || []).length;
console.log(`[patch-google-mobile-ads] rewrote ${calls} invokeJavaMethod call(s) to the RN 0.89 codegen shape`);
