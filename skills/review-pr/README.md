# review-pr

A read-only review partner for other people's GitHub PRs. It prioritizes real merge blockers, checks earlier feedback against current code, and drafts copy-ready [Conventional Comments](https://conventionalcomments.org/). It never submits or changes a review on GitHub.

## Use

Authenticate `gh` as the account whose pending and posted comments you want to read. In pi, run:

```text
/skill:review-pr https://github.com/OWNER/REPO/pull/123
/skill:review-pr 123
```

Use a number when the repository is clear, such as from its local clone. Use the same command for a re-review; the skill reads the previous rounds from GitHub. In Claude Code, use `/review-pr`.

See [smoke cases](tests/cases.md) for synthetic checks and a manual pending-draft check.
