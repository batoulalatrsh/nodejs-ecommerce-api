import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import prettier from "eslint-config-prettier/flat";

export default defineConfig([
  ...nextVitals,
  prettier,
  {
    rules: {
      "no-unused-vars": "error",
      "no-undef": "error",
    },
  },
  {
    // Features stay apart, so several can be built at the same time
    files: ["src/features/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/features/*", "../../*"],
              message:
                "A feature uses components and lib, never another feature. Import its own files with ./",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/components/**", "src/lib/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/features/*"],
              message: "Shared code never depends on a feature.",
            },
          ],
        },
      ],
    },
  },
  globalIgnores([".next/**", "test-results/**", "playwright-report/**"]),
]);
