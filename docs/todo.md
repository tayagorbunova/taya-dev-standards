# To do

## Final polish

Plan these together with the `planning` skill before sending the repo.

### Shared lint package

- Add an oxlint version of the shared config next to the ESLint one, for TypeScript 7 projects such as new Vite apps. Every shared rule runs in oxlint 1.98 on TypeScript 7. The `no-comments` rule must stop using `sourceCode.getInlineConfigNodes()`, which oxlint lacks, and recognise `eslint-` and `oxlint-` directives instead. Oxlint's plugin support, which the naming and comment rules need, is still alpha.
- Fix the peer ranges. `typescript: ">=6"` is wrong: typescript-eslint supports TypeScript below 6.1, and the ESLint config crashes on TypeScript 7. Stylelint 18 needs `stylelint-config-recommended` 19.
- Add the TypeScript import resolver that Scend and taya-website both add on top of the shared ESLint config.
- Decide whether Scend's general rules belong in the shared config: `@typescript-eslint/no-deprecated`, no ternaries in JSX, `useId` for element ids, and the React hooks rules.
- Stylelint: allow `clamp()` for fluid font sizes, keywords in any case such as `currentcolor`, and system colours such as `ButtonText`.
- A shared version of Scend's `prototype/scripts/check.mjs`, to automate the `styling` checks.
- Tests and CI for the configs.

### README

- Rewrite it for an outside reader: why the repo exists, a workflow diagram, and agent failures mapped to the rules or lint checks that fixed them.
- Explain setup: run `scripts/install.sh` once on each computer and after adding a skill. It links each skill into `~/.claude/skills` and the `rules` folder into `~/.claude/rules`.
- List Google's `modern-web-guidance` and Vercel's `web-design-guidelines` skills as prerequisites, with their install commands.
- Update the install pin, which still says `#v0.2.0`.
