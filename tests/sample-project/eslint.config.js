import sharedConfig from "taya-dev-standards/eslint";

export default [
  ...sharedConfig,
  {
    languageOptions: {
      parserOptions: { tsconfigRootDir: import.meta.dirname },
    },
  },
];
