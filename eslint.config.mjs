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
          paths: ["zod", "react", "next", "@prisma/client", "crypto"],
          patterns: [
            "node:*",
            "next/*",
            "@/shared/application/*",
            "@/shared/infrastructure/*",
            "@/shared/presentation/*",
            "../contracts",
            "../contracts/**",
            "../application",
            "../application/**",
            "../infrastructure",
            "../infrastructure/**",
            "../presentation",
            "../presentation/**",
          ],
        },
      ],
    },
  },
  {
    files: ["src/modules/*/application/**/*.ts"],
    ignores: ["src/modules/*/application/**/*.test.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: ["zod", "react", "next", "@prisma/client"],
          patterns: [
            "next/*",
            "@/shared/infrastructure/*",
            "@/shared/presentation/*",
            "../infrastructure",
            "../infrastructure/**",
            "../presentation",
            "../presentation/**",
          ],
        },
      ],
    },
  },
  {
    files: ["src/modules/*/server.ts"],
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
            {
              group: ["./infrastructure", "./infrastructure/**"],
              message: "Los handlers HTTP deben depender de ./composition, no de infraestructura.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/modules/*/presentation/**/*.{ts,tsx}"],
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
            {
              group: [
                "../infrastructure",
                "../infrastructure/**",
                "../server",
                "@/shared/infrastructure/*",
              ],
              message: "La UI habla con el backend solo por HTTP (/api/...).",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/modules/*/contracts.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: ["react", "next", "@prisma/client"],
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
            {
              group: [
                "./domain",
                "./domain/**",
                "./application",
                "./application/**",
                "./infrastructure",
                "./infrastructure/**",
                "./presentation",
                "./presentation/**",
                "next/*",
                "@/shared/infrastructure/*",
                "@/shared/presentation/*",
              ],
              message:
                "contracts.ts es el contrato público: solo tipos, sin capas internas ni runtime.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/shared/**/*.{ts,tsx}"],
    ignores: ["src/shared/infrastructure/prisma/generated/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/modules", "@/modules/**"],
              message: "shared no puede depender de ningún slice.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/modules/*/infrastructure/**/*.ts"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector:
            "ThrowStatement > NewExpression[callee.name=/^(Validation|NotFound|Conflict|Forbidden|Unauthorized|Domain)Error$/]",
          message:
            "Las reglas de negocio van en domain/ o application/. El adaptador devuelve datos o null.",
        },
      ],
    },
  },
  {
    files: ["src/modules/**/*.{ts,tsx}", "src/shared/**/*.{ts,tsx}"],
    ignores: ["**/*-seed.ts", "src/shared/infrastructure/prisma/generated/**"],
    rules: {
      "max-lines": [
        "error",
        { max: 300, skipBlankLines: true, skipComments: true },
      ],
    },
  },
]);

export default eslintConfig;
