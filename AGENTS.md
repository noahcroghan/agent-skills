# Agent Instructions

## Markdown

After creating or editing any Markdown file, format it with Prettier, then lint it with markdownlint, from the repo root:

```sh
npx --yes prettier --write path/to/file.md
npx --yes markdownlint-cli2 --no-globs path/to/file.md
```

- Never align tables or wrap lines by hand; let Prettier do it. Tables must stay in Prettier's aligned format.
- Fix any remaining markdownlint errors without disabling rules. Config: `.prettierrc.json`, `.markdownlint-cli2.jsonc`.
- Don't format files under `skills/concise/tests/cases/`; they are verbatim test inputs.
- To check the whole repo: `npx --yes prettier --check "**/*.md"` and `npx --yes markdownlint-cli2`.
