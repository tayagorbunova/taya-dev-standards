<p><a href="rules"><img src="docs/images/tab-rules.svg" alt="Rules" align="top"></a><a href="skills"><img src="docs/images/tab-skills.svg" alt="Skills" align="top"></a><a href="configs"><img src="docs/images/tab-configs.svg" alt="Configs" align="top"></a><br><img src="docs/images/cover.svg" alt="taya-dev-standards: rules and skills for Claude Code, plus shared configs"></p>

## What's inside

### Rules

The files in `rules/` load in every Claude Code session.

| File               | What it covers                                                                                 |
| ------------------ | ---------------------------------------------------------------------------------------------- |
| `core.md`          | The working agreement: decisions, clean design, finishing work and where to record what's left |
| `communication.md` | How the agent writes to the user: answer first, short plain sentences, one question at a time  |
| `code.md`          | Comments, naming, types and readability, with TypeScript and React examples                    |
| `testing.md`       | When a test is worth writing, and how to write it                                              |
| `verification.md`  | Which checks each kind of change needs, how to fix bugs, and code review                       |

### Skills

Each folder in `skills/` is a skill that loads when its task comes up.

| Skill         | What it does                                                                                                       |
| ------------- | ------------------------------------------------------------------------------------------------------------------ |
| `planning`    | For bigger work: settle the open questions, write a short plan, get it approved, then build it step by step        |
| `prototyping` | Explore a few versions of a design, pick one, build every state of it, then move it into the app                   |
| `styling`     | House rules for CSS: units, design tokens, layout, accessibility and motion, plus the checks every UI change needs |

### Configs

`configs/` holds lint and format configs that projects install as a package.

| Config    | What it checks                                                                                                                                                                                                |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| oxlint    | TypeScript and JavaScript: correctness, deprecated calls, React hooks and import cycles. It bans code comments, ternaries inside JSX and hard-coded element ids, and file and folder names must be kebab case |
| Stylelint | CSS: design tokens for colours and spacing, `rem` font sizes, and no `vh`, `transition: all`, removed focus outlines or `!important`                                                                          |
| Prettier  | Formatting                                                                                                                                                                                                    |

### check-page

`check-page` is a command that checks one page of a running app. It takes screenshots at 320, 768 and 1280 px wide, at 200% zoom, with very large text, in forced colours and with reduced motion. It also scans the page with axe-core, checks for sideways scrolling and lists the tab order. The `styling` skill runs it once a UI change is done.

## Workflow

<img src="docs/images/flow.svg" alt="Workflow in five steps. 1. Prototype: settle the look before building it. 2. Plan: make the important decisions up front. 3. Build: write the code, tests first. 4. Check: run lint, types, tests and UI checks. 5. Review: an agent reviews the code, then the user approves it.">

## Credits

Parts of `planning` and the testing rules come from [Matt Pocock's skills](https://github.com/mattpocock/skills), and parts of `prototyping` from [Emil Kowalski's](https://github.com/emilkowalski/skills). The `styling` skill uses Google's [`modern-web-guidance`](https://github.com/GoogleChrome/modern-web-guidance) and Vercel's [`web-design-guidelines`](https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines).
