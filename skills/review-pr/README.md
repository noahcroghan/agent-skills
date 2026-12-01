# review-pr

A review partner for other people's GitHub PRs. It prioritizes real merge blockers, tests suspected defects in your local checkout, checks earlier feedback against current code, and drafts copy-ready [Conventional Comments](https://conventionalcomments.org/). It never submits or changes a review on GitHub, and leaves your checkout as it found it.

## Use

Authenticate `gh` as the account whose pending and posted comments you want to read. Check out the PR branch (for example, `gh pr checkout 123`), set up the project, and start pi from that clone. Then run:

```text
/skill:review-pr
/skill:review-pr 123
/skill:review-pr https://github.com/OWNER/REPO/pull/123
```

With no argument, the skill reviews the PR for the checked-out branch. It reads the PR, issues, and review history from GitHub, and runs tests or drives the app (Playwright, or `browse` when your login is needed) in the checkout. Without a matching checkout, it reviews from GitHub only. Use the same command for a re-review; the skill reads the previous rounds from GitHub. In Claude Code, use `/review-pr`.

See [smoke cases](tests/cases.md) for synthetic checks and a manual pending-draft check.
