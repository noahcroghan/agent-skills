# concise

Rewrites the agent's entire previous response as tight bullet points: every important detail kept (results, numbers, paths, commands, caveats, open questions), nothing said twice, no filler. The output is plain ASCII and avoids every AI-writing tell on the [claudisms.ai](https://claudisms.ai/) banlist.

## Usage

Run it in pi right after a long response:

```text
/skill:concise
/skill:concise just the risks and open questions
```

In Claude Code, use `/concise`. Text after the command narrows the focus. The skill has `disable-model-invocation: true`, so the agent only uses it when you ask.

## What it does

- Condenses only what was already said. It doesn't re-run tools, add facts, or change conclusions.
- Keeps exact strings exact: code identifiers, paths, commands, and error messages stay verbatim.
- Keeps meaningful hedges ("untested", "likely") and questions put to you.
- Leads with the outcome, then details, caveats, and next steps, grouped under bold labels when long.
- Drops preambles, narration, closing summaries that repeat the body, and sign-offs.
- Outputs only printable ASCII: dashes, curly quotes, arrows, symbols, and emojis are replaced with ASCII or words. The one exception is a verbatim literal in backticks (a file name, identifier, or error message) that really contains non-ASCII.
- Rewrites anything on the claudisms.ai banlist (a condensed copy is in `SKILL.md`) in plain words, including bold `**Term:**` bullet openers, "not just X, it's Y", and em dashes.

## Tests

`tests/run.mjs` runs end-to-end checks with pi. It needs Node.js 18 or later and `pi` on `PATH`, and works on macOS, Linux, and Windows. For each case in `tests/cases/`, it seeds a fresh session so that the agent's previous turn is the case text, runs `/skill:concise`, and checks the output:

- `<case>.must`: details that must survive (`a || b` accepts either)
- `<case>.mustnot`: filler that must be gone
- `<case>.once`: details that must appear exactly once
- bullets only, and under 60% of the original word count
- outside code: printable ASCII only, and no match for `tests/claudisms.txt`, the regex-checkable part of the banlist (metaphorical uses of common words like "shape" or "carry" need a human eye)

`cases/claudisms.md` is a response stuffed with banned phrases, emojis, and non-ASCII characters.

```sh
node tests/run.mjs
node tests/run.mjs debug-report
```

Set `PI_TEST_MODEL` to pick a model, for example `PI_TEST_MODEL=claude-haiku-5-5 node tests/run.mjs` in a POSIX shell or `$env:PI_TEST_MODEL = "claude-haiku-5-5"` first in PowerShell.

The banlist in `SKILL.md` and `tests/claudisms.txt` is a snapshot of claudisms.ai; the site keeps adding entries. The tests call a real model, so they cost tokens, and results can vary between runs.
