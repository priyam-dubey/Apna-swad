const { defineConfig } = require("eslint/config");
const expoFlat = require("eslint-config-expo/flat");

module.exports = defineConfig([expoFlat, { ignores: ["dist/*", ".expo/*"] }]);
