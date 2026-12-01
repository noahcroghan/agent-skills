#!/usr/bin/env bash
# Link each skill in this repo into the directories agents load skills from:
#
#   ~/.agents/skills/<name>   pi and other Agent Skills clients
#   ~/.claude/skills/<name>   Claude Code
#
# and each pi prompt template in prompts/ into ~/.pi/agent/prompts/, so pi gets
# a plain /<name> command for skills that Claude Code already exposes that way.
#
# Existing files in those directories are left alone. Re-run after adding,
# removing, or renaming a skill or prompt, or after moving this clone.
set -euo pipefail

repo="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
skills="$repo/skills"
prompts="$repo/prompts"

# link_one <source> <target>: symlink unless something else already owns the name.
link_one() {
	local src="$1" target="$2"

	if [ -L "$target" ]; then
		[ "$(readlink "$target")" = "$src" ] && return 0
		# Replace broken links (e.g. after moving this clone); keep working ones.
		if [ -e "$target" ]; then
			echo "skip: $target already links to $(readlink "$target")" >&2
			return 0
		fi
	elif [ -e "$target" ]; then
		echo "skip: $target already exists" >&2
		return 0
	fi

	ln -sfn "$src" "$target"
	echo "linked $target"
}

# prune <dest> <source root>: remove broken links into <source root>, left
# behind by files deleted or renamed in this repo.
prune() {
	local link
	for link in "$1"/*; do
		[ -L "$link" ] && [ ! -e "$link" ] || continue
		case "$(readlink "$link")" in
		"$2"/*)
			rm "$link"
			echo "removed stale $link"
			;;
		esac
	done
}

link_skills() {
	local dest="$1"

	# Older versions of this script linked the whole directory to $skills.
	# Replace that with a real directory so per-skill links don't land in the repo.
	if [ -L "$dest" ] && [ "$(cd "$dest" 2>/dev/null && pwd -P)" = "$(cd "$skills" && pwd -P)" ]; then
		rm "$dest"
		echo "replaced old directory link $dest"
	fi
	mkdir -p "$dest"

	local dir
	for dir in "$skills"/*/; do
		dir="${dir%/}"
		[ -f "$dir/SKILL.md" ] || continue
		link_one "$dir" "$dest/$(basename "$dir")"
	done
	prune "$dest" "$skills"
}

link_prompts() {
	local dest="$1" file
	[ -d "$prompts" ] || return 0
	mkdir -p "$dest"
	for file in "$prompts"/*.md; do
		[ -f "$file" ] || continue
		link_one "$file" "$dest/$(basename "$file")"
	done
	prune "$dest" "$prompts"
}

link_skills "$HOME/.agents/skills"
link_skills "$HOME/.claude/skills"
link_prompts "$HOME/.pi/agent/prompts"
