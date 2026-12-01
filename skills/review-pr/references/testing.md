# Test the PR in the local checkout

The user checks out the PR branch so you can read and run it. GitHub stays the source for the PR description, linked issues, review history, and checks. Testing confirms or rules out specific findings; it is not a full QA pass.

## Confirm the checkout

```sh
git rev-parse --show-toplevel
git remote -v
git rev-parse HEAD
git status --porcelain
```

A remote must match the PR's base or head repository, and `HEAD` must equal the PR's `headRefOid`. If `HEAD` is older, ahead with unpushed commits, or on another branch, or if the tree has uncommitted changes, say exactly what differs. Results from local-only changes don't describe the PR. Don't fix the checkout yourself; ask the user to update it, or continue with a GitHub-only review and mark local results as unavailable.

Record the initial `git status --porcelain` output so you can compare it at the end.

## Leave the checkout as you found it

- Don't run commands that change `HEAD`, the index, branches, or tracked files: no `checkout`, `switch`, `pull`, `reset`, `stash`, `commit`, `rebase`, or `push`.
- Put scratch files, such as Playwright scripts, request payloads, and repro inputs, in a temporary directory outside the repository.
- For a temporary edit to tracked code (a log line, a breakpoint, a new test), use a disposable worktree: `git worktree add --detach "$tmp" HEAD`, then `git worktree remove --force "$tmp"`. The worktree lacks untracked files such as installed dependencies and `.env`. If the tree was clean at the start, a temporary in-place edit is acceptable instead; revert it and confirm `git status --porcelain` is empty again.
- Git-ignored build output and caches are fine.
- At the end, compare `git status --porcelain` with the start and report any difference.

## Review before running

Running tests or the app executes the PR's code with the user's permissions, environment, credentials, and network access. That includes changed source, tests, test setup, build plugins, scripts, and install hooks, not only changed `package.json` scripts. Inspect the changed code that a command will execute before running it.

Ask before running anything, and say why, when either applies:

- The author is untrusted: `author_association` from the [PR read](github.md) is `FIRST_TIME_CONTRIBUTOR`, `FIRST_TIMER`, `CONTRIBUTOR`, `MANNEQUIN`, or `NONE`, unless the user says they trust the author. Treat `MEMBER`, `OWNER`, and `COLLABORATOR` as trusted, even from a fork (`isCrossRepository`).
- Changed code the command will execute does something a test or dev server shouldn't need: reaches the network beyond local services, reads credentials or files outside the repository, spawns unexpected processes, decodes or evaluates obfuscated content, adds or upgrades dependencies, or changes install hooks, CI configuration, or deployment scripts.

A review can miss obfuscated code or a compromised dependency, so it lowers the risk without removing it. When the user declines, mark the affected findings **not tested**.

## Choose what to run

- Use the repository's documented commands from its README, contribution guide, package scripts, Makefile, or CI workflow. Run the narrowest one that answers the question, such as one test file or test name, before a suite.
- Ask before installing or upgrading dependencies, changing a lockfile, seeding or migrating a database, or doing setup that needs secrets. If the project isn't set up and the user doesn't want it set up, mark the affected findings **not tested**.
- Never run anything that touches shared or remote state: deploys, publishing, pushes, migrations against a non-local database, sending email or messages, or calls to production or paid APIs. Use local or development configuration only.
- Set timeouts on long-running commands. Stop every process you started, such as dev servers and watchers.

## Web apps

- Reuse a dev server the user already has running if it serves this checkout; ask if unsure. Otherwise start one in the background, on a free port if the default is taken, and stop it afterward.
- Prefer Playwright with a fresh browser profile. Use the project's Playwright if installed; otherwise run it from a temporary directory without adding it to the project.
- Use `browse`, which drives the user's real browser, when the repro needs the user's login or the user wants to watch. It carries the user's real sessions, so stay on the local app and its sign-in flow, and don't change data outside the local environment.
- Reproduce one path at a time: starting state, actions, expected result, observed result. Collect console errors, failed requests, and a screenshot when it clarifies the comment.
- Simulate slow, failed, or malformed responses with request interception, such as Playwright's `page.route`, rather than breaking a backend.

## Debug a finding

- Turn each suspected defect into a concrete check: a failing test, a script, a request, or a browser sequence. Decide the expected result before running it.
- If the check passes when you predicted a failure, rule out a wrong setup before dropping the finding.
- Record the command or steps, the result, and the commit tested. Quote the relevant lines of output rather than whole logs.
