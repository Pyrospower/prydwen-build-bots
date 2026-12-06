import { defineConfig } from "vite-plus";

export default defineConfig({
  fmt: {
    useTabs: false,
    singleQuote: false,
    semi: true,
    trailingComma: "all",
    bracketSpacing: true,
  },
  lint: {
    categories: { correctness: "error" },
    rules: {
      curly: ["error", "multi-line", "consistent"],
      "max-nested-callbacks": ["error", { max: 4 }],
      "no-console": "off",
      "no-empty-function": "error",
      "no-inline-comments": "error",
      "no-lonely-if": "error",
      "no-shadow": ["error", { allow: ["err", "resolve", "reject"] }],
      "no-undef": "off",
      "no-var": "error",
      "prefer-const": "error",
      yoda: "error",
    },
  },
});
