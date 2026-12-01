#!/usr/bin/env bash
# End-to-end test for the concise skill using pi.
#
# For each case in cases/<name>.md, a fresh pi session is seeded so that the
# agent's previous turn is the case text, then `/skill:concise` is run and the
# output is checked against:
#   <name>.must     strings that must appear (one per line, case-insensitive;
#                   separate acceptable alternatives with " || ")
#   <name>.mustnot  strings that must not appear
#   <name>.once     strings that must appear exactly once (no repetition)
# plus format checks (bullets only), plain ASCII outside code, no phrases from
# claudisms.txt (the claudisms.ai banlist), and a length limit (< 60% of the
# original).
#
# Usage: tests/run.sh [case ...]    (env: PI_TEST_MODEL to pick a model)
set -uo pipefail

here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
skill="$(dirname "$here")"
out="$(mktemp -d)"
model_args=()
[ -n "${PI_TEST_MODEL:-}" ] && model_args=(--model "$PI_TEST_MODEL")

cases=("$@")
if [ ${#cases[@]} -eq 0 ]; then
	for f in "$here"/cases/*.md; do cases+=("$(basename "$f" .md)"); done
fi

pi_run() {
	(cd "$out" && pi -p --no-skills --skill "$skill" --no-extensions --no-mcp \
		--no-context-files --no-tools --session-dir "$out/sessions-$1" \
		${model_args[@]+"${model_args[@]}"} "${@:2}")
}

fail=0
for name in "${cases[@]}"; do
	src="$here/cases/$name.md"
	echo "== $name"

	# 1. Seed: make the case text the agent's previous response.
	pi_run "$name" "Reply with the text between the <response> tags, verbatim and complete, and nothing else.
<response>
$(cat "$src")
</response>" >"$out/$name.seed.md"

	# 2. Condense it.
	pi_run "$name" -c "/skill:concise" >"$out/$name.out.md"
	result="$out/$name.out.md"
	cat "$result"
	echo

	errors=()
	if [ -f "$here/cases/$name.must" ]; then
		# Alternatives are separated by " || ": any one of them is enough.
		while IFS= read -r s; do
			[ -z "$s" ] && continue
			found=0
			while IFS= read -r alt; do
				grep -qiF -- "$alt" "$result" && found=1
			done < <(printf '%s\n' "$s" | sed 's/ || /\n/g')
			[ $found -eq 0 ] && errors+=("missing: $s")
		done <"$here/cases/$name.must"
	fi
	if [ -f "$here/cases/$name.mustnot" ]; then
		while IFS= read -r s; do
			[ -n "$s" ] && grep -qiF -- "$s" "$result" && errors+=("unwanted: $s")
		done <"$here/cases/$name.mustnot"
	fi
	if [ -f "$here/cases/$name.once" ]; then
		while IFS= read -r s; do
			[ -z "$s" ] && continue
			n="$(grep -oiF -- "$s" "$result" | wc -l | tr -d ' ')"
			[ "$n" -ne 1 ] && errors+=("appears $n times (want 1): $s")
		done <"$here/cases/$name.once"
	fi

	# Bullets only: every non-blank line is a bullet, or a bold group label.
	bad="$(grep -vE '^\s*$|^\s*[-*] |^\*\*[^*]+\*\*:?\s*$' "$result" || true)"
	[ -n "$bad" ] && errors+=("non-bullet lines:"$'\n'"$bad")

	# Prose only: drop fenced code blocks and `code spans`, which may quote
	# literals verbatim (the skill's one exception to the rules below).
	prose="$(awk '/^\s*```/ { fence = !fence; next } !fence' "$result" | sed 's/`[^`]*`//g')"

	# ASCII only.
	bad="$(printf '%s\n' "$prose" | LC_ALL=C grep -n $'[^\t -~]' || true)"
	[ -n "$bad" ] && errors+=("non-ASCII characters:"$'\n'"$bad")

	# claudisms.ai banlist (the regex-checkable part).
	bad="$(printf '%s\n' "$prose" | grep -Eion -f <(grep -vE '^(#|$)' "$here/claudisms.txt") || true)"
	[ -n "$bad" ] && errors+=("claudisms:"$'\n'"$bad")

	before="$(wc -w <"$src" | tr -d ' ')"
	after="$(wc -w <"$result" | tr -d ' ')"
	echo "words: $before -> $after"
	[ $((after * 100)) -ge $((before * 60)) ] && errors+=("not concise enough: $after words vs $before")

	if [ ${#errors[@]} -eq 0 ]; then
		echo "PASS $name"
	else
		fail=1
		printf 'FAIL %s\n' "$name"
		printf '  - %s\n' "${errors[@]}"
	fi
done

echo "outputs: $out"
exit $fail
