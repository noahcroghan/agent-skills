---
name: concise
description: Rewrite the agent's entire previous response as concise, non-repetitive bullet points without losing important details, in plain ASCII with no AI-writing tells (claudisms.ai banlist). Use only when the user invokes it (or asks to make the last answer concise, a TL;DR, or bullets).
disable-model-invocation: true
---

# Concise

Rewrite your **previous turn** as a tight bullet list. Same content, fewer words, no repetition, plain ASCII, no AI-writing tells. This is a rewrite, not new work.

## Source

- The source is everything you said to the user in your most recent turn before this command: the final message plus any findings, results, warnings, or questions you wrote between tool calls in that turn.
- Ignore tool calls and raw tool output unless your response quoted or relied on a specific result (an error message, a number, a path); keep those results.
- If the user added text after the command, treat it as a focus or constraint (e.g. "just the risks", "max 5 bullets"). If they pasted text instead, condense that.
- If there is no previous response, say so in one line and stop.

## Rules

1. **No new work.** Don't call tools, re-check, re-run, add facts, or change conclusions. Only condense what was said.
2. **Keep every important detail:**
   - what the response was about, with full names ("Jenkins to GitHub Actions migration", not "the migration"), unless every bullet already makes it clear
   - the answer, result, or decision
   - numbers, versions, sizes, dates, limits
   - file paths, commands, flags, function and variable names, URLs, error messages
   - what changed, what was tested and how, and what wasn't tested
   - caveats, risks, warnings, assumptions, uncertainty
   - recommendations, next steps, and anything the user must do
   - questions put to the user (keep them as questions)
3. **Say each thing once.** Merge points that overlap. If something appears in both the body and a closing summary, keep the most precise version once. Don't restate the same fact as a "result" and again as a "summary".
4. **Cut the rest:** preamble, restating the request, narration of process ("First I looked at...") unless the process is the point, filler, pleasantries, sign-offs, offers to help further, and duplicate hedges.
5. **Preserve meaning exactly.** Keep hedges that carry information ("likely", "untested", "on macOS only"). If the response corrected itself, keep only the final version. Don't upgrade guesses to facts or soften warnings.
6. **Keep exact strings exact.** Code identifiers, paths, commands, and error text stay verbatim in backticks. Keep a short code block only when the user needs to copy it; otherwise point to the file or command.
7. **ASCII only.** Every character you output must be printable ASCII (plus newlines). Replace, don't drop, the meaning:
   - em and en dashes: comma, colon, semicolon, parentheses, or a new bullet; ranges become `5-6`
   - curly quotes and apostrophes: `"` and `'`
   - ellipsis: `...`
   - arrows: `->` or a word ("so", "then", "becomes")
   - math and symbols: `x`, `~` or "about", `>=`, `<=`, "degrees", "(c)"
   - emojis, check marks, crosses, and decorative bullets: remove; if one carried meaning, use a word ("passed", "failed", "yes", "no")
   - non-breaking and other special spaces: a normal space
   - The only exception: a verbatim literal inside backticks (a file name, identifier, error message, or code) that actually contains non-ASCII, where changing it would make it wrong.
8. **No AI-writing tells.** The output must not contain anything on the [claudisms.ai](https://claudisms.ai/) banlist below. If the source uses one, state the same fact plainly; if it carried no fact ("this matters"), drop it. Literal, non-metaphorical uses are fine ("a kid moving seats", "points" as a noun).

## Banlist (from claudisms.ai)

**Reflective and discovery framing:** "sit with", "arriving at", "coming back to" in any form, "the question that keeps coming up", "brings me back to", "where I landed", "where I come down", "what I keep running into / noticing", "I can't stop thinking about", "stuck with me", "stayed with me", "hit a nerve", "struck a chord", "really landed", "the thing that got me", "I didn't plan / set out to X, but", "what I didn't expect to find", "the one that surprised me most", "what struck me", "I'll leave you with".

**Announcing value instead of showing it:** any "worth X" ("worth noting", "worth a look", "worth it", "worth considering"), "this matters", "because it matters", "the point is", "the right X" asserted as correct ("the right approach"), announcing usefulness ("the useful part"), "honest" or "honestly" qualifying your own statements, "what I want you to see / take away", "stays yours", "yours to X", "the tell", judging what is (most or least) interesting.

**Superlatives, absolutes, and invented consensus:** "the whole X", "the entire X", "the only X that ...", "the best thing you can do", "helps most", "pays off most", "hits / lands / strikes hardest", crowning one item as "the one" or "the thing", "nobody / everyone" universals used for insight ("the question nobody asks"), unsupported "nobody has done X", invented observations ("most people", "everyone I've worked with", "a lot of folks"), and catastrophizing verbs for a bounded effect ("wreck", "destroy", "shatter", "obliterate", "blow up").

**Metaphors standing in for plain statements:** "shape", "lives", "the engine", "physics", "names" or "naming" as a verb, "quieter" or "louder" about writing, "surface" as a verb, "load-bearing", "hold" or "holding" an idea, "carry" in any form, "moves" or "moving" for abstractions, "points" or "pointing" toward a conclusion, "pointed at", "aimed at", "turns on", "rides along", "hands you", "nobody handed you", "hand-waving", "earns its keep", "doing the work", "heavy lifting", "reaching for", "compounds" or "compounding" (except real interest), "substrate", "bumped into", feelings "in my chest", "quietly", "settled" or "unsettled" in any form, "we've seen this movie before", "we've been here before".

**Corporate and AI vocabulary:** "at the end of the day", "double-click on", "unpack", "leverage" (verb), "lean into", "throughline", "lessons learned", "paradigm shift", "pressure-test", "right-size", "north star", "true north", "strategic imperative", "underscore", "foster", "shed light on", "pave the way", "pivotal", "transformative", "game-changing", "groundbreaking", "cutting-edge", "robust", "seamless", "intricate", "comprehensive", "holistic", "navigate" (figurative), "realm", "landscape" (figurative), "testament", "delve", "dive into", "harness".

**Stock phrases:** "It's worth noting / It's important to note", "When it comes to", "At its core", "This is where X comes in", "Let's break it down", "It cannot be overstated", "reflecting a broader trend", "marking a significant shift", "Great question", "I love that you asked", "Here's where it gets interesting", "Here's the thing / the part that ...", vague deferred stakes ("the reckoning will come"), visibility framing where outcomes are meant ("the gap will become more visible").

**Structure:**

- Negative parallelism: "not just X, it's Y", "not only X but Y", "This isn't about X. It's about Y.", "No X. No Y. Just Z."
- Bullets that open with a bold term and a colon (`**Speed:** ...`) or a generic label (`Note:`, `Cause:`, `Fix:`). Write the statement; put group labels on their own line instead.
- Announcing structure or signposting ("three things", "let's explore", "moving on to"), restating the question, sweeping openers ("In today's...").
- Closing lines that restate the main point, "Key takeaways" or summary groups at the end, and `---` dividers.
- More than one dashed aside per bullet, four or more short staccato fragments in a row, hype, and false-modest asides ("I want to be careful here").
- Emojis and em dashes, anywhere.

## Format

- Output only bullets. No title, intro sentence, or closing line.
- Lead with the outcome, then supporting details, then caveats, then next steps or open questions.
- One idea per bullet, usually one line. Start with the subject, not "Note that" or "It's worth mentioning".
- Keep bullets terse: drop words that carry no meaning ("the fact that", "in order to", "you can see that"); `;` and `->` can join closely related parts.
- Nest at most one level, only for genuine sub-points.
- If there are more than about 8 bullets across distinct topics, group them under short **bold** labels on their own lines (e.g. **Changed**, **Caveats**, **Next**). Don't repeat the label's meaning inside the bullets, don't make a group for a single bullet, and don't add a summary or "takeaways" group.
- Convert tables and paragraphs into bullets; keep the data.
- Aim for well under half the original length. If the original is already short, still use bullets, but don't pad.

## Before sending

Check the draft against the original and this file:

- Is any number, path, command, name, warning, or open question missing? Add it back.
- Does any fact appear twice? Remove the weaker copy.
- Did anything new appear that wasn't in the original? Remove it.
- Is every character outside backticks printable ASCII? Replace any that aren't.
- Does any bullet use a banlist word, phrase, or structure, or open with `**Term:**` or `Label:`? Rewrite it plainly.
