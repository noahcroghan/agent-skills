#!/usr/bin/env node
// Link each skill in this repo into the directories agents load skills from:
//
//   ~/.agents/skills/<name>   pi and other Agent Skills clients
//   ~/.claude/skills/<name>   Claude Code
//
// Works on macOS, Linux, and Windows with no dependencies beyond Node.js:
//
//   node scripts/link.mjs
//
// On Windows the links are directory junctions, which (unlike symlinks) need
// neither administrator rights nor Developer Mode.
//
// Existing skills in those directories are left alone. Re-run after adding,
// removing, or renaming a skill, or after moving this clone.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const isWindows = process.platform === "win32";
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const skills = path.join(repo, "skills");

// Normalize a path for comparison: absolute, no `\\?\` prefix (junction
// targets on Windows), no trailing separator, and case-insensitive on Windows.
function norm(p) {
	let s = path.resolve(p.replace(/^\\\\\?\\/, ""));
	if (s.length > path.parse(s).root.length) s = s.replace(/[\\/]+$/, "");
	return isWindows ? s.toLowerCase() : s;
}

const samePath = (a, b) => norm(a) === norm(b);
const isInside = (child, parent) => norm(child).startsWith(norm(parent) + path.sep);

function isLink(p) {
	try {
		return fs.lstatSync(p).isSymbolicLink(); // true for junctions too
	} catch {
		return false;
	}
}

function realpath(p) {
	try {
		return fs.realpathSync(p);
	} catch {
		return null;
	}
}

// Absolute target of a link, resolved against the link's directory.
function linkTarget(p) {
	return path.resolve(path.dirname(p), fs.readlinkSync(p).replace(/^\\\\\?\\/, ""));
}

// Remove a link without touching what it points to. Directory links on
// Windows may need rmdir instead of unlink.
function removeLink(p) {
	try {
		fs.unlinkSync(p);
	} catch (err) {
		if (!isWindows || !["EPERM", "EISDIR"].includes(err.code)) throw err;
		fs.rmdirSync(p);
	}
}

function linkInto(dest) {
	// Older versions of this script linked the whole directory to `skills`.
	// Replace that with a real directory so per-skill links don't land in the repo.
	if (isLink(dest) && realpath(dest) && samePath(realpath(dest), realpath(skills))) {
		removeLink(dest);
		console.log(`replaced old directory link ${dest}`);
	}
	fs.mkdirSync(dest, { recursive: true });

	const names = fs
		.readdirSync(skills, { withFileTypes: true })
		.filter((e) => e.isDirectory() && fs.existsSync(path.join(skills, e.name, "SKILL.md")))
		.map((e) => e.name)
		.sort();

	for (const name of names) {
		const dir = path.join(skills, name);
		const target = path.join(dest, name);

		if (isLink(target)) {
			if (samePath(linkTarget(target), dir)) continue;
			// Replace broken links (e.g. after moving this clone); keep working ones.
			if (fs.existsSync(target)) {
				console.error(`skip: ${target} already links to ${linkTarget(target)}`);
				continue;
			}
			removeLink(target);
		} else if (fs.existsSync(target)) {
			console.error(`skip: ${target} already exists`);
			continue;
		}

		// "junction" only matters on Windows; elsewhere this is a plain symlink.
		fs.symlinkSync(dir, target, "junction");
		console.log(`linked ${target}`);
	}

	// Remove broken links left behind by skills deleted or renamed in this repo.
	for (const name of fs.readdirSync(dest)) {
		const link = path.join(dest, name);
		if (isLink(link) && !fs.existsSync(link) && isInside(linkTarget(link), skills)) {
			removeLink(link);
			console.log(`removed stale ${link}`);
		}
	}
}

const home = os.homedir();
linkInto(path.join(home, ".agents", "skills"));
linkInto(path.join(home, ".claude", "skills"));
