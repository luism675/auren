import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    ".next/**",
    ".agents/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "src/shared/infrastructure/prisma/generated/**",
  ]),
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "@/modules/*/domain",
                "@/modules/*/domain/**",
                "@/modules/*/application",
                "@/modules/*/application/**",
                "@/modules/*/infrastructure",
                "@/modules/*/infrastructure/**",
                "@/modules/*/presentation",
                "@/modules/*/presentation/**",
                "@/modules/*/composition",
              ],
              message: "Entre slices solo se importa por index, contracts, server o ui.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/modules/*/domain/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: ["zod", "react", "next", "@prisma/client"],
          patterns: ["next/*", "@/shared/infrastructure/*", "@/shared/presentation/*"],
        },
      ],
    },
  },
]);

export default eslintConfig;
