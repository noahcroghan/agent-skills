# concise

Rewrites the agent's entire previous response as tight bullet points: every important detail kept (results, numbers, paths, commands, caveats, open questions), nothing said twice, no filler.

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

## Tests

`tests/run.sh` runs end-to-end checks with pi. For each case in `tests/cases/`, it seeds a fresh session so that the agent's previous turn is the case text, runs `/skill:concise`, and checks the output:

- `<case>.must`: details that must survive (`a || b` accepts either)
- `<case>.mustnot`: filler that must be gone
- `<case>.once`: details that must appear exactly once
- bullets only, and under 60% of the original word count

```sh
tests/run.sh
PI_TEST_MODEL=claude-haiku-5-5 tests/run.sh debug-report
```

The tests call a real model, so they cost tokens, and results can vary between runs.
