import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";
import checkFile from "eslint-plugin-check-file";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const hardcodedUrlSelector = "Literal[value=/^(https?:|wss?:|mailto:)/i]";

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    plugins: {
      "check-file": checkFile,
    },
    rules: {
      "@typescript-eslint/no-explicit-any": "off",
      "@typescript-eslint/no-unused-vars": "warn",
    },
  },
  // Enforce camelCase filenames and folders in standardized architecture directories
  {
    files: [
      "src/features/**/*.{ts,tsx}",
      "src/constants/**/*.{ts,tsx}",
      "src/lib/**/*.{ts,tsx}",
      "src/store/**/*.{ts,tsx}",
      "src/types/**/*.{ts,tsx}",
      "src/components/custom/**/*.{ts,tsx}",
    ],
    rules: {
      "check-file/filename-naming-convention": [
        "error",
        {
          "**/*.{ts,tsx}": "CAMEL_CASE",
        },
        {
          ignoreMiddleExtensions: true,
        },
      ],
      "check-file/folder-naming-convention": [
        "error",
        {
          "src/features/**/": "CAMEL_CASE",
          "src/components/custom/**/": "CAMEL_CASE",
        },
      ],
    },
  },
  // Block hardcoded URLs outside src/constants/urls.ts and test files
  {
    files: [
      "src/features/**/*.{ts,tsx}",
      "src/lib/**/*.{ts,tsx}",
      "src/store/**/*.{ts,tsx}",
      "src/components/custom/**/*.{ts,tsx}",
      "src/components/dashboardLayout/**/*.{ts,tsx}",
      "src/components/provider/**/*.{ts,tsx}",
      "src/components/shared/modalLayout.tsx",
    ],
    ignores: ["**/*.test.{ts,tsx}", "src/constants/urls.ts"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: hardcodedUrlSelector,
          message:
            "Hardcoded URLs are not allowed. Import URLs from '@/constants/urls' instead.",
        },
      ],
    },
  },
];

export default eslintConfig;
