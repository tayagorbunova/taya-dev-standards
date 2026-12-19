import type { OxlintConfig } from "oxlint";
import type { Config as PrettierConfig } from "prettier";
import type { Config as StylelintConfig } from "stylelint";
import oxlintConfig from "taya-dev-standards/oxlint";
import prettierConfig from "taya-dev-standards/prettier";
import stylelintConfig from "taya-dev-standards/stylelint";

export const oxlint: OxlintConfig = oxlintConfig;

export const prettier: PrettierConfig = prettierConfig;

export const stylelint: StylelintConfig = stylelintConfig;
