---
name: concise
description: Rewrite the agent's entire previous response as concise, non-repetitive bullet points without losing important details. Use only when the user invokes /concise (or asks to make the last answer concise, a TL;DR, or bullets).
disable-model-invocation: true
---

# Concise

Rewrite your **previous turn** as a tight bullet list. Same content, fewer words, no repetition. This is a rewrite, not new work.

## Source

- The source is everything you said to the user in your most recent turn before this command: the final message plus any findings, results, warnings, or questions you wrote between tool calls in that turn.
- Ignore tool calls and raw tool output unless your response quoted or relied on a specific result (an error message, a number, a path); keep those results.
- If the user added text after the command, treat it as a focus or constraint (e.g. "just the risks", "max 5 bullets"). If they pasted text instead, condense that.
- If there is no previous response, say so in one line and stop.

## Rules

1. **No new work.** Beyond loading this skill, don't call tools, re-check, re-run, add facts, or change conclusions. Only condense what was said.
2. **Keep every important detail:**
   - the answer, result, or decision
   - numbers, versions, sizes, dates, limits
   - file paths, commands, flags, function and variable names, URLs, error messages
   - what changed, what was tested and how, and what wasn't tested
   - caveats, risks, warnings, assumptions, uncertainty
   - recommendations, next steps, and anything the user must do
   - questions put to the user (keep them as questions)
3. **Say each thing once.** Merge points that overlap. If something appears in both the body and a closing summary, keep the most precise version once. Don't restate the same fact as a "result" and again as a "summary".
4. **Cut the rest:** preamble, restating the request, narration of process ("First I looked at…") unless the process is the point, filler, pleasantries, sign-offs, offers to help further, and duplicate hedges.
5. **Preserve meaning exactly.** Keep hedges that carry information ("likely", "untested", "on macOS only"). If the response corrected itself, keep only the final version. Don't upgrade guesses to facts or soften warnings.
6. **Keep exact strings exact.** Code identifiers, paths, commands, and error text stay verbatim in backticks. Keep a short code block only when the user needs to copy it; otherwise point to the file or command.

## Format

- Output only bullets. No title, intro sentence, or closing line.
- Lead with the outcome, then supporting details, then caveats, then next steps or open questions.
- One idea per bullet, usually one line. Start with the key word, not "Note that" or "It's worth mentioning".
- Write terse fragments, not full sentences: drop words that carry no meaning ("the fact that", "in order to", "you can see that") and use `:`, `;`, `→` to connect.
- Nest at most one level, only for genuine sub-points.
- If there are more than about 8 bullets across distinct topics, group them under short **bold** labels on their own lines (e.g. **Changed**, **Caveats**, **Next**). Don't repeat the label's meaning inside the bullets, and don't make a group for a single bullet.
- Convert tables and paragraphs into bullets; keep the data.
- Aim for well under half the original length. If the original is already short, still use bullets, but don't pad.

## Before sending

Check quickly against the original:

- Is any number, path, command, name, warning, or open question missing? Add it back.
- Does any fact appear twice? Remove the weaker copy.
- Did anything new appear that wasn't in the original? Remove it.
