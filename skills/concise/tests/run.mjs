#!/usr/bin/env node
// End-to-end test for the concise skill using pi. Runs on macOS, Linux, and
// Windows with Node.js and `pi` on PATH.
//
// For each case in cases/<name>.md, a fresh pi session is seeded so that the
// agent's previous turn is the case text, then `/skill:concise` is run and the
// output is checked against:
//   <name>.must     strings that must appear (one per line, case-insensitive;
//                   separate acceptable alternatives with " || ")
//   <name>.mustnot  strings that must not appear
//   <name>.once     strings that must appear exactly once (no repetition)
// plus format checks (bullets only), plain ASCII outside code, no phrases from
// claudisms.txt (the claudisms.ai banlist), and a length limit (< 60% of the
// original).
//
// Usage: node tests/run.mjs [case ...]    (env: PI_TEST_MODEL to pick a model)
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const skill = path.dirname(here);
const out = fs.mkdtempSync(path.join(os.tmpdir(), "concise-tests-"));
const modelArgs = process.env.PI_TEST_MODEL ? ["--model", process.env.PI_TEST_MODEL] : [];
const isWindows = process.platform === "win32";

// Read a text file as LF-only lines, whatever the checkout's line endings.
const readText = (file) => fs.readFileSync(file, "utf8").replace(/\r\n?/g, "\n");
const readLines = (file) => (fs.existsSync(file) ? readText(file).split("\n") : null);

let cases = process.argv.slice(2);
if (cases.length === 0) {
	cases = fs
		.readdirSync(path.join(here, "cases"))
		.filter((f) => f.endsWith(".md"))
		.map((f) => f.slice(0, -3))
		.sort();
}

// On Windows `pi` may be a .cmd shim, which can only be started through the
// shell. Arguments are simple (no newlines; prompts go through stdin), so
// double-quoting each one is enough for cmd.exe.
const quoteForCmd = (a) => (/^[\w./:=@+-]+$/.test(a) ? a : `"${a.replace(/"/g, '""')}"`);

function pi(name, args, input = "") {
	const fullArgs = [
		"-p", "--no-skills", "--skill", skill, "--no-extensions", "--no-mcp",
		"--no-context-files", "--no-tools", "--session-dir", path.join(out, `sessions-${name}`),
		...modelArgs, ...args,
	];
	const res = isWindows
		? spawnSync(["pi", ...fullArgs].map(quoteForCmd).join(" "), { cwd: out, input, shell: true, encoding: "utf8" })
		: spawnSync("pi", fullArgs, { cwd: out, input, encoding: "utf8" });
	if (res.error) throw res.error;
	if (res.stderr) process.stderr.write(res.stderr);
	return (res.stdout ?? "").replace(/\r\n?/g, "\n");
}

// Count non-overlapping, case-insensitive occurrences of a literal string,
// line by line (like `grep -oiF | wc -l`).
function countLiteral(text, needle) {
	const n = needle.toLowerCase();
	let count = 0;
	for (const line of text.toLowerCase().split("\n")) {
		for (let i = line.indexOf(n); i !== -1; i = line.indexOf(n, i + n.length)) count++;
	}
	return count;
}
const containsLiteral = (text, needle) => text.toLowerCase().includes(needle.toLowerCase());

// Lines matching a regex, numbered like `grep -n`.
function grepLines(text, re) {
	return text
		.split("\n")
		.map((line, i) => [i + 1, line])
		.filter(([, line]) => re.test(line));
}

const claudisms = new RegExp(
	readLines(path.join(here, "claudisms.txt"))
		.filter((l) => l && !l.startsWith("#"))
		.map((l) => `(?:${l})`)
		.join("|"),
	"i",
);

const words = (text) => text.split(/\s+/).filter(Boolean).length;

let fail = false;
for (const name of cases) {
	const src = path.join(here, "cases", `${name}.md`);
	console.log(`== ${name}`);

	// 1. Seed: make the case text the agent's previous response.
	const seed = pi(
		name,
		[],
		`Reply with the text between the <response> tags, verbatim and complete, and nothing else.
<response>
${readText(src).replace(/\n+$/, "")}
</response>`,
	);
	fs.writeFileSync(path.join(out, `${name}.seed.md`), seed);

	// 2. Condense it.
	const result = pi(name, ["-c", "/skill:concise"]);
	fs.writeFileSync(path.join(out, `${name}.out.md`), result);
	console.log(result);

	const errors = [];
	const caseFile = (ext) => readLines(path.join(here, "cases", `${name}.${ext}`)) ?? [];

	// Alternatives are separated by " || ": any one of them is enough.
	for (const s of caseFile("must").filter(Boolean)) {
		if (!s.split(" || ").some((alt) => containsLiteral(result, alt))) errors.push(`missing: ${s}`);
	}
	for (const s of caseFile("mustnot").filter(Boolean)) {
		if (containsLiteral(result, s)) errors.push(`unwanted: ${s}`);
	}
	for (const s of caseFile("once").filter(Boolean)) {
		const n = countLiteral(result, s);
		if (n !== 1) errors.push(`appears ${n} times (want 1): ${s}`);
	}

	// Bullets only: every non-blank line is a bullet, or a bold group label.
	const nonBullets = result
		.split("\n")
		.filter((l) => !/^\s*$|^\s*[-*] |^\*\*[^*]+\*\*:?\s*$/.test(l));
	if (nonBullets.length) errors.push(`non-bullet lines:\n${nonBullets.join("\n")}`);

	// Prose only: drop fenced code blocks and `code spans`, which may quote
	// literals verbatim (the skill's one exception to the rules below).
	let fence = false;
	const prose = result
		.split("\n")
		.filter((l) => (/^\s*```/.test(l) ? ((fence = !fence), false) : !fence))
		.map((l) => l.replace(/`[^`]*`/g, ""))
		.join("\n");

	// ASCII only.
	const nonAscii = grepLines(prose, /[^\t -~]/);
	if (nonAscii.length) errors.push(`non-ASCII characters:\n${nonAscii.map(([n, l]) => `${n}:${l}`).join("\n")}`);

	// claudisms.ai banlist (the regex-checkable part).
	const banned = grepLines(prose, claudisms).flatMap(([n, l]) =>
		[...l.matchAll(new RegExp(claudisms.source, "gi"))].map((m) => `${n}:${m[0]}`),
	);
	if (banned.length) errors.push(`claudisms:\n${banned.join("\n")}`);

	const before = words(readText(src));
	const after = words(result);
	console.log(`words: ${before} -> ${after}`);
	if (after * 100 >= before * 60) errors.push(`not concise enough: ${after} words vs ${before}`);

	if (errors.length === 0) {
		console.log(`PASS ${name}`);
	} else {
		fail = true;
		console.log(`FAIL ${name}`);
		for (const e of errors) console.log(`  - ${e}`);
	}
}

console.log(`outputs: ${out}`);
process.exit(fail ? 1 : 0);
