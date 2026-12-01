# agent-skills

My personal [Agent Skills](https://agentskills.io/specification), used with [pi](https://github.com/badlogic/pi-mono), Claude Code, and other compatible agents.

## Skills

| Skill | Description |
| --- | --- |
| [`ask-user-question`](skills/ask-user-question/) | Ask a short structured questionnaire instead of guessing, then wait for the reply. |
| [`concise`](skills/concise/) | `/concise`: rewrite the previous response as non-repetitive bullet points without losing details. |
| [`markdown-autolint`](skills/markdown-autolint/) | Lint and clean up Markdown with `markdownlint` while preserving wording and meaning. |

## Setup

```sh
git clone https://github.com/noahcroghan/agent-skills.git
agent-skills/scripts/link.sh
```

Clone anywhere you like; `link.sh` finds the repo from its own location. It adds one symlink per skill to `~/.agents/skills/` (pi and other Agent Skills clients) and `~/.claude/skills/` (Claude Code), and one per prompt template in `prompts/` to `~/.pi/agent/prompts/`. Files you already have there are left alone; if a name is already taken, that item is skipped with a message.

Edits in the repo take effect immediately; run `/reload` in pi. Re-run the script after adding, removing, or renaming a skill or prompt, or after moving the clone.

## Adding a skill

1. Create `skills/<name>/SKILL.md` with `name` and `description` frontmatter. Keep `name` equal to the directory name.
2. Put supporting files beside it (`references/`, `assets/`, `scripts/`) and refer to them with paths relative to the skill directory.
3. For a skill meant to be run as a command, Claude Code already offers `/<name>`. To get the same in pi, add `prompts/<name>.md`, a pi prompt template that tells the agent to read `~/.agents/skills/<name>/SKILL.md` (see [`prompts/concise.md`](prompts/concise.md)).
4. Run `scripts/link.sh`, then commit and push.

## License

[MIT](LICENSE)
