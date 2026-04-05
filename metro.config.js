const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

// Metro 0.83+ schema no longer accepts this watcher flag; @expo/metro-config may still set it.
if (config.watcher && "unstable_workerThreads" in config.watcher) {
  delete config.watcher.unstable_workerThreads;
}

// Fix for Windows path issue with node:sea
config.transformer = {
  ...config.transformer,
  asyncRequireModulePath: require.resolve(
    "metro-runtime/src/modules/asyncRequire"
  ),
};

// Ensure resolver properly handles node: protocol
config.resolver = {
  ...config.resolver,
  blockList: [
    // Ignore node:sea and other node: aliases that cause issues
    /node:sea/,
    /node:v8/,
    /node:inspector/,
  ],
};

module.exports = config;
