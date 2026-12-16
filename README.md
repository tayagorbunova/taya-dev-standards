# taya-dev-standards

My standards for every project: rules and skills for Claude Code, and lint and format configs.

- `rules/`: the working agreement, communication, code, testing and verification rules, which load in every project.
- `skills/`: shared skills that load when a task needs them: planning, prototyping and styling.
- `configs/`: oxlint, Stylelint and Prettier configs, installed as a package.

## Using the configs in a project

Add the package as a dev dependency, pinned to a tag:

    pnpm add -D github:tayagorbunova/taya-dev-standards#v0.2.0

Then extend the configs and add the project's own rules after them:

- oxlint: `oxlint.config.ts` contains `defineConfig({ extends: [sharedConfig] })`, with `sharedConfig` imported from `"taya-dev-standards/oxlint"`. Install `oxlint-tsgolint` too, for the type-aware rules.
- Stylelint: `extends: ["taya-dev-standards/stylelint"]`.
- Prettier: `.prettierrc.json` contains `"taya-dev-standards/prettier"`.

`pnpm exec check-page <page address>` screenshots and scans a page for the `styling` skill's checks. It needs `playwright` and `axe-core` in the project.
