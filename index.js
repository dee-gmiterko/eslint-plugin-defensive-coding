/**
 * ESLint plugin to detect defensive coding anti-patterns.
 */

import noEmptyFallback from "./rules/no-empty-fallback.js";
import noEnumElseFallback from "./rules/no-enum-else-fallback.js";
import noReExports from "./rules/no-re-exports.js";
import noDynamicImport from "./rules/no-dynamic-import.js";
import noEmojiInScript from "./rules/no-emoji-in-script";
import noEmojiInComponent from "./rules/no-emoji-in-component";

const configs = {
  recommended: {
    plugins: ["defensive-coding"],
    rules: {
      "defensive-coding/no-empty-fallback": "error",
      "defensive-coding/no-enum-else-fallback": "error",
      "defensive-coding/no-re-exports": "error",
      "defensive-coding/no-dynamic-import": "error",
      "defensive-coding/no-emojis-in-script": "error",
      "defensive-coding/no-emojis-in-component": "error",
    },
  },
  flat: {},
};

const plugin = {
  meta: {
    name: "eslint-plugin-defensive-coding",
    version: "1.0.0",
  },
  rules: {
    "no-empty-fallback": noEmptyFallback,
    "no-enum-else-fallback": noEnumElseFallback,
    "no-re-exports": noReExports,
    "no-dynamic-import": noDynamicImport,
    "no-emojis-in-script": noEmojiInScript,
    "no-emojis-in-component": noEmojiInComponent,
  },
  configs,
};

Object.assign(configs.flat, {
  recommended: {
    plugins: { "defensive-coding": plugin },
    rules: configs.recommended.rules,
  },
});

export default plugin;
