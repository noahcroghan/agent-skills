# concise

Rewrites the agent's entire previous response as tight bullet points: every important detail kept (results, numbers, paths, commands, caveats, open questions), nothing said twice, no filler.

## Usage

Run it right after a long response:

```text
/concise
/concise just the risks and open questions
```

- **Claude Code:** `/concise` comes from the skill itself.
- **pi:** `/concise` comes from the prompt template [`prompts/concise.md`](../../prompts/concise.md), which `scripts/link.sh` links into `~/.pi/agent/prompts/`. `/skill:concise` also works.

Text after the command narrows the focus. The skill has `disable-model-invocation: true`, so the agent only uses it when you ask.

## What it does

- Condenses only what was already said. It doesn't re-run tools, add facts, or change conclusions.
- Keeps exact strings exact: code identifiers, paths, commands, and error messages stay verbatim.
- Keeps meaningful hedges ("untested", "likely") and questions put to you.
- Leads with the outcome, then details, caveats, and next steps, grouped under bold labels when long.
- Drops preambles, narration, closing summaries that repeat the body, and sign-offs.

## Tests

`tests/run.sh` runs end-to-end checks with pi. For each case in `tests/cases/`, it seeds a fresh session so that the agent's previous turn is the case text, runs the command, and checks the output:

- `<case>.must`: details that must survive (`a || b` accepts either)
- `<case>.mustnot`: filler that must be gone
- `<case>.once`: details that must appear exactly once
- bullets only, and under 60% of the original word count

```sh
tests/run.sh                          # via /skill:concise
CONCISE_VIA=template tests/run.sh     # via the /concise prompt template
PI_TEST_MODEL=claude-haiku-5-5 tests/run.sh debug-report
```

The tests call a real model, so they cost tokens, and results can vary between runs.
