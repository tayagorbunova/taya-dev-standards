import { fileURLToPath } from "node:url";

const PLUGIN = fileURLToPath(new URL("./plugin/index.js", import.meta.url));

const TYPESCRIPT_FILES = ["**/*.{ts,tsx,mts,cts}"];

const JAVASCRIPT_FILES = ["**/*.{js,jsx,mjs,cjs}"];

export default {
  plugins: ["eslint", "typescript", "unicorn", "oxc", "import", "react"],
  jsPlugins: [PLUGIN],
  categories: { correctness: "error" },
  options: { typeAware: true },
  rules: {
    curly: ["error", "all"],
    "no-array-constructor": "error",
    "no-case-declarations": "error",
    "no-empty": "error",
    "no-fallthrough": "error",
    "no-nested-ternary": "error",
    "no-prototype-builtins": "error",
    "no-regex-spaces": "error",
    "no-use-before-define": "error",
    "no-useless-assignment": "error",
    "no-var": "error",
    "prefer-const": "error",
    "prefer-rest-params": "error",
    "prefer-spread": "error",
    "preserve-caught-error": "error",

    "import/no-cycle": ["error", { ignoreExternal: true }],
    "react/rules-of-hooks": "error",
    "unicorn/filename-case": ["error", { case: "kebabCase" }],

    "standards/kebab-case-folders": "error",
    "standards/no-comments": "error",
    "standards/no-hard-coded-id": "error",
    "standards/no-jsx-ternary": "error",
  },

  overrides: [
    {
      files: TYPESCRIPT_FILES,
      rules: {
        "typescript/ban-ts-comment": "error",
        "typescript/no-deprecated": "error",
        "typescript/no-empty-object-type": "error",
        "typescript/no-explicit-any": "error",
        "typescript/no-misused-promises": "error",
        "typescript/no-namespace": "error",
        "typescript/no-require-imports": "error",
        "typescript/no-unnecessary-type-assertion": "error",
        "typescript/no-unnecessary-type-constraint": "error",
        "typescript/no-unsafe-argument": "error",
        "typescript/no-unsafe-assignment": "error",
        "typescript/no-unsafe-call": "error",
        "typescript/no-unsafe-enum-comparison": "error",
        "typescript/no-unsafe-function-type": "error",
        "typescript/no-unsafe-member-access": "error",
        "typescript/no-unsafe-return": "error",
        "typescript/only-throw-error": "error",
        "typescript/prefer-promise-reject-errors": "error",
        "typescript/require-await": "error",
        "typescript/restrict-plus-operands": "error",
      },
    },

    {
      files: JAVASCRIPT_FILES,
      rules: {
        "no-redeclare": "error",
        "no-undef": "error",
      },
    },
  ],
};
