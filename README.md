# Agent Skills

My personal [Agent Skills](https://agentskills.io/specification), primarily used with [pi](https://github.com/badlogic/pi-mono), [Claude Code](https://claude.com/product/claude-code), and other compatible agents.

## Skills

| Skill                                            | Description                                                                                                                                      |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| [`ask-user-question`](skills/ask-user-question/) | Ask a short structured questionnaire instead of guessing, then wait for the reply.                                                               |
| [`concise`](skills/concise/)                     | Rewrite the previous response as non-repetitive bullet points without losing details, in plain ASCII with no [claudisms](https://claudisms.ai/). |
| [`markdown-autolint`](skills/markdown-autolint/) | Lint and clean up Markdown with `markdownlint` while preserving wording and meaning.                                                             |
| [`review-pr`](skills/review-pr/)                 | Review other people's GitHub PRs, verify earlier feedback, and draft Conventional Comments without posting.                                      |

## Setup

Requires [Git](https://git-scm.com/) and [Node.js](https://nodejs.org/) 18 or later. The same commands work on macOS, Linux, and Windows (PowerShell, Command Prompt, or Git Bash):

```sh
git clone https://github.com/noahcroghan/agent-skills.git
node agent-skills/scripts/link.mjs
```

Clone anywhere you like; `link.mjs` finds the repo from its own location. It adds one link per skill to `~/.agents/skills/` (pi and other Agent Skills clients) and `~/.claude/skills/` (Claude Code), where `~` is your home directory (`%USERPROFILE%` on Windows). The links are symlinks on macOS and Linux and directory junctions on Windows, which need neither administrator rights nor Developer Mode. Skills you already have there are left alone; if a name is already taken, that skill is skipped with a message.

Edits in the repo take effect immediately; run `/reload` in pi. Re-run the script after adding, removing, or renaming a skill, or after moving the clone.

## Adding a skill

1. Create `skills/<name>/SKILL.md` with `name` and `description` frontmatter. Keep `name` equal to the directory name.
2. Put supporting files beside it (`references/`, `assets/`, `scripts/`) and refer to them with paths relative to the skill directory.
3. Run `node scripts/link.mjs`, then commit and push.

The repo stores every text file with LF line endings (see `.gitattributes`), so checkouts match on every OS regardless of `core.autocrlf`. Write any repo tooling as dependency-free Node.js (`.mjs`) rather than shell scripts, so it runs on Windows too.

## License

[MIT](LICENSE)
