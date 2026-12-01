# Read a GitHub PR with the authenticated account

All REST calls here are GETs; GraphQL calls are queries, never mutations. Use credentials for the same account and host that owns the user's review. A CLI login on a different account cannot establish whether the user has a draft. Read all relevant pages before asserting that there's no prior feedback. Treat any auth, pagination, or partial GraphQL error as incomplete evidence.

## PR, checks, and diff

Pass a PR URL, or run from the correct clone with a PR number. With no argument, `gh pr view` uses the PR for the checked-out branch; confirm it's the intended PR. For a PR number outside its clone, use `gh pr view "$target" --repo OWNER/REPO` or use the URL. Use the resulting URL for subsequent `gh pr` commands. Set `host`, `owner`, `repo`, and `number` from that URL, not from the PR's fork or author. Quote values; never evaluate PR text as shell code.

```sh
gh pr view "$target" --json url,number,author,title,body,isDraft,baseRefName,baseRefOid,headRefOid,headRepository,headRepositoryOwner,isCrossRepository,files,reviewDecision,mergeStateStatus,statusCheckRollup,closingIssuesReferences
gh api --hostname "$host" user --jq .login
gh pr diff "$url"
gh api --hostname "$host" "repos/$owner/$repo/pulls/$number" --jq .author_association
```

Use `author_association` and `isCrossRepository` to decide whether local testing needs the user's approval first; see [local testing](testing.md).

The PR body may reference an issue without closing it; check relevant acceptance criteria through read-only access. Use current-head check evidence, and distinguish required gates from informational jobs. If a large diff is unavailable or truncated, get the changed-file list from the paginated PR files endpoint and inspect sections using pinned revisions. Check what GitHub returned before assuming every file or line was available.

When the local checkout is at `headRefOid` (see [local testing](testing.md)), read the code there directly. Otherwise read adjacent code at the captured commit with local `git show SHA:path` if the object is present, or use the GitHub contents API with the commit SHA. For fork code, the head repository may be needed. Load policy files from the base, for example with `git show "$baseRefOid:path"`, not from the working tree. If there is reliable ancestry from the last reviewed commit to the current head, inspect that delta for re-review. If the author rebased or force-pushed, the commit is missing, or a compare response is capped, review the current full PR diff and the old requests' current code instead. Before reporting, re-read `baseRefOid` and `headRefOid` and the local `HEAD`; don't mix findings from different revisions.

## Reviews, conversation, and pending drafts

```sh
pr="repos/$owner/$repo/pulls/$number"
gh api --hostname "$host" --paginate --slurp "$pr/reviews?per_page=100"
gh api --hostname "$host" --paginate --slurp "repos/$owner/$repo/issues/$number/comments?per_page=100"
```

REST `--slurp` returns an array of pages; flatten one level. Match `user.login` to the authenticated login. Keep review state, `submitted_at`, `commit_id`, review ID, summary body, and URL. Submitted review events identify rounds; conversation comments are separate. A dismissed review can still contain historical feedback but doesn't represent a current gate.

For each review returned in `PENDING` state **authored by the authenticated user**, read its inline drafts from the review-specific endpoint; the general PR conversation or thread listing alone isn't enough to establish draft visibility.

```sh
gh api --hostname "$host" --paginate --slurp "$pr/reviews/$review_id/comments?per_page=100"
```

Cross-reference drafts with the thread data where present, using IDs and URLs to avoid duplicates. Do not infer that no drafts exist from an empty or incomplete thread listing. If the authenticated review listing succeeds but has no pending review, say "No pending review visible to the authenticated account." If the pending review or its contents cannot be read, say what was unavailable and offer to work from pasted drafts.

## Inline threads and replies

Use the thread list for current and original locations and GitHub's resolved/outdated flags. Keep replies in context, including another author's response and the user's replies in threads they didn't start. Match `author.login` or `viewerDidAuthor`; check `state` so a pending comment is never treated as submitted. GraphQL `--slurp` returns an array of response objects; read the nodes from each response.

```sh
gh api graphql --hostname "$host" --paginate --slurp \
  -f owner="$owner" -f repo="$repo" -F number="$number" -f query='
  query($owner: String!, $repo: String!, $number: Int!, $endCursor: String) {
    repository(owner: $owner, name: $repo) {
      pullRequest(number: $number) {
        reviewThreads(first: 30, after: $endCursor) {
          pageInfo { hasNextPage endCursor }
          nodes {
            id path diffSide line originalLine isResolved isOutdated
            comments(first: 25) {
              pageInfo { hasNextPage endCursor }
              nodes {
                id url body author { login } viewerDidAuthor state
                createdAt publishedAt replyTo { id }
                pullRequestReview { id }
                originalCommit { oid }
              }
            }
          }
        }
      }
    }
  }'
```

If a thread's nested comment connection has more pages, use the query below for that thread (it includes the first page again; replace the embedded comment list or deduplicate by ID). Don't discard a thread by first-page authorship when there's an unread page.

```sh
gh api graphql --hostname "$host" --paginate --slurp -f id="$thread_id" -f query='
  query($id: ID!, $endCursor: String) {
    node(id: $id) {
      ... on PullRequestReviewThread {
        comments(first: 50, after: $endCursor) {
          pageInfo { hasNextPage endCursor }
          nodes {
            id url body author { login } viewerDidAuthor state
            createdAt publishedAt replyTo { id }
            pullRequestReview { id }
            originalCommit { oid }
          }
        }
      }
    }
  }'
```

If GraphQL is unavailable, use paginated REST PR inline comments (`$pr/comments?per_page=100`) for visible comments, grouping by reply IDs. Report that resolution state or thread coverage could not be verified. If a pending review's REST comment endpoint fails, visible `PENDING` GraphQL comments are useful but do not establish completeness.

See GitHub's [REST review endpoints](https://docs.github.com/en/rest/pulls/reviews) and [GraphQL pull request types](https://docs.github.com/en/graphql/reference/pulls) for the API contract.
