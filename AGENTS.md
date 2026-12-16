# taya-dev-standards

The user's standards for every project. Every file in `rules/` loads in every project, through a link in `~/.claude/rules`; `skills/` holds shared skills.

- After adding a skill, run `scripts/install.sh` to link it into `~/.claude/skills`. A new rules file needs nothing: the whole folder is linked.
- Rules here apply to every project. Write their examples in the user's stack: TypeScript, React and CSS.
- A rule only one project needs stays in that project.
