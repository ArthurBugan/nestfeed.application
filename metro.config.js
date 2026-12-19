const { getDefaultConfig } = require("expo/metro-config");
const { withUniwindConfig } = require("uniwind/metro");

const config = getDefaultConfig(__dirname);

const sentryStaleRequest = "expo-router/build/global-state/router-store";

const uniwindConfig = withUniwindConfig(config, {
  cssEntryFile: "./global.css",
  dtsFile: "./src/uniwind-types.d.ts",
  extraThemes: ['groupify']
});

const realRnPackages = ["expo-asset"];

const uniwindResolve = uniwindConfig.resolver.resolveRequest;
uniwindConfig.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === sentryStaleRequest) {
    return { type: "empty" };
  }
  if (moduleName === "react-native") {
    const origin = context.originModulePath ?? "";
    const needsRealRn = realRnPackages.some((pkg) =>
      origin.includes(`/node_modules/${pkg}/`)
    );
    if (needsRealRn) {
      return context.resolveRequest(context, moduleName, platform);
    }
  }
  return uniwindResolve(context, moduleName, platform);
};

module.exports = uniwindConfig;
