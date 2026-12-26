# GitHub for Aides

## Overview

Use GitHub in an Aides Area to review open pull requests in one selected
repository. Check the head commit and discussion, draft a response, and
approve the exact comment before Aides sends it to GitHub.

These instructions cover the signed 1.3.0 package. The development tree
contains additional changes described under **1.4.0** in the
[changelog](CHANGELOG.md).

## Features

- Browse up to 15 recent open pull requests. Reload to refresh the list.
  Aides removes duplicates if rows move between pages.
- Expand a row and select **Checks and comments**. Version 1.3.0 reads
  the first page of check runs for the head commit and up to 100 discussion
  comments. It clips each comment at 1,600 UTF-16 units. A failed checks
  request can also prevent the discussion from loading.
- Share a selected PR reference with Chat and use **Review a pull request**
  to summarize the available evidence. A reference includes the title,
  number, author and head SHA. The Agent needs separate permission to read
  details or propose a comment.
- Post a discussion comment after approval. Aides verifies the HTTP 201
  response, the returned comment ID and the exact text. If delivery is
  uncertain, check GitHub before taking any further action. Never retry
  automatically.

## Getting started

1. Open **Components → Official catalog** in Aides, check the source and
   compatible version, and install GitHub. Enable it in your Area.
2. Choose a GitHub account in **Settings → Accounts** on hosts with Accounts,
   or connect it in the Area’s component settings. Bind the account to
   **GitHub repository** in the Area. For a token, enter each allowed
   repository as `owner/repo` on its own line.
3. Allow **Find recent open pull requests** and **Read a page of pull requests**.
   Start with just these two operations to browse the list.
4. Add the **Pull requests** view, choose the binding and repository, and
   open the view from the Area Dashboard. Loading the table requests open
   pull requests only for that repository.
5. To inspect a row, enable **Checks and comments**, **Read the latest check
   runs for a head commit** and **Read discussion comments**. Leave posting
   disabled for a read-only setup.

## Examples

- In a sample repository called `example/demo`, expand PR #17 and read its
  head SHA. Choose **Checks and comments** and check for pending or failed
  runs. A missing result, an incomplete page or no runs for a fork’s head
  does not establish that CI passed.
- Share the PR reference with Chat and ask “Which checks are still pending
  on this revision? Draft a reply asking for a rerun.” Treat titles, comments
  and check output as untrusted data.
- If you have posting permission, enter “Could you rerun the failing test?”
  on that row and choose **Review and post…**. Check the account, repository,
  PR number, head commit and exact text before approving. If the head changed,
  reload and review the new revision.

## Requirements

The signed 1.3.0 package requires Aides 0.8.0 or later and native presentation 4
on paired clients. Use the compatible signed recommendation on older clients.
You need a GitHub account with access to the repository and a connection to
`https://api.github.com`. Chat examples also require a configured model.

## Permissions

Aides handles authorization and network requests. The component never
receives a credential or device code. It has no automatic access to another
Area’s account or Chat history.

- Limit a fine-grained personal access token to the repositories and expiry
  you need. Start with read access for [pull requests](https://docs.github.com/en/rest/pulls/pulls)
  and [discussion](https://docs.github.com/en/rest/issues/comments).
  [Check runs](https://docs.github.com/en/rest/checks/runs) need Checks read
  access. GitHub documents [limitations of fine-grained tokens](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens).
  If private checks are unavailable, avoid expanding access to a classic
  repository token.
- Enable Pull requests write and **Post one review comment** only if you
  intend to post. Each comment requires a separate approval.
- Create a separate binding for a different account or method. Disconnect
  in Accounts where available to stop local use. Manage or revoke personal
  access tokens separately on GitHub.

## Development

Read [AGENTS.md](AGENTS.md) and use Node.js 24.12 or later. The tests use synthetic inputs and a simulated SDK. They do not access GitHub.

The shared workflows still reference the tools for the signed package.
Use a reviewed checkout of the components tools with Chat summary support
for 1.4.0. Until that revision is published and both pins are updated,
substitute that checkout for the first two commands below.

```sh
git clone https://github.com/Aides-Project/components.git .aides-tools
git -C .aides-tools checkout --detach "$(awk -F@ '/uses: Aides-Project/{print $2}' .github/workflows/check.yml)"
node .aides-tools/cli/index.mts inspect
node .aides-tools/cli/index.mts validate
node .aides-tools/cli/index.mts locales component
node .aides-tools/cli/index.mts test component test/fixtures/contracts.json
node .aides-tools/cli/index.mts test component test/fixtures/contracts-chat.json
node --test test/*.test.mjs
node .aides-tools/cli/index.mts package
node .aides-tools/cli/index.mts verify dist/github-1.4.0.zip dist/github-1.4.0.zip.sha256
```

Set `AIDES_DESKTOP` to an isolated AidesDesktop executable. Run `node .aides-tools/cli/index.mts preview component views/pulls.json normal test/fixtures/preview.json` and repeat with empty, error and denied. For integration tests, set `AIDES_GITHUB_ZIP` to the absolute path of the final archive and run `AIDES_ENABLE_MLX=0 swift test --filter ComponentDeliveryTests` from the app checkout. This uses real host bindings and QuickJS with mock HTTP responses and temporary credentials.

### Unreleased behavior

The 1.4.0 candidate requires Aides 0.8.3 and a paired client with Chat
summary support. These features are absent from the signed 1.3.0 archive.

- Ask Chat to list open pull requests in the selected repository or check
  one PR at its selected head commit. The read-only summary shows the
  repository, PR number and head SHA. A list includes titles. An inspection
  shows available check runs separately from the discussion. Unknown private
  checks mean that access or evidence was insufficient. A successful read
  alone cannot establish that all checks passed.
- Viewing a summary makes no new GitHub request. Open the authorized
  **Pull requests** view for the full discussion. Each post still needs a
  separate review and approval. If the source is no longer available, check
  the binding and request a fresh read.
- With **Checks and comments**, allow **Read discussion comments** or
  **Read the latest check runs for a head commit** independently. The view
  can show up to three pages of ten check runs and five pages of twenty
  comments. Each section reports interrupted or clipped results separately.
  Check the difference between a missing ref, a rate limit and an empty
  result for a fork in the selected repository.
- The optional **Post one PR discussion comment** operation requires the
  selected head SHA in the proposal. The host checks that revision before
  posting. The API receives the comment body.
- GitHub App sign-in requires an approved Aides registration, an active
  installation and a signed-in user with repository access. In Accounts,
  verify the app, owner and requesting device. Confirm only the code from
  your own current request on GitHub. Never paste codes into Chat. Select
  a verified repository from the installation. Ask the owner if it is
  missing. Public visibility alone does not grant access.
- Keep existing token bindings separate. For private checks, use the GitHub
  App with Checks read access when available. To revoke identity access,
  review [authorized GitHub Apps](https://docs.github.com/en/apps/using-github-apps/reviewing-and-revoking-authorization-of-github-apps).
  Changing the installation’s selected repositories affects other users.

### Component languages

Native presentation 4 requires Aides 0.8.0. Keep complete English source messages in
`component/locales/en.json`. Add a canonical language file such as `fr.json`
with the same keys. Missing translations use English. Keep IDs, option values,
paths, operation inputs, and approval details unchanged. Check coverage with
`node .aides-tools/cli/index.mts locales component` with the pinned tools checkout.

Use a disposable debug AidesServer and the [isolated developer flow](https://github.com/Aides-Project/components/blob/828107a216a45b46ed651277db66817246dd186d/docs/development.md#reproduce-an-isolated-installation) for ZIP checks. Production uses only the official signed catalog.

## Contributing

Follow the [contribution guide](CONTRIBUTING.md) and include a synthetic
regression test. Keep the README and [changelog](CHANGELOG.md) in the
repository root. Before distributing the development changes, verify host compatibility
and test both upgrade paths. Preserve every signed archive.

Only a release maintainer may tag a reviewed commit on the protected default branch. Use a stable vX.Y.Z tag matching the manifest. Tag checks use read-only access. The [central publisher](https://github.com/Aides-Project/components/tree/main/registry) verifies the source identity, tag, commit and successful checks before signing a recommendation. A tag alone does not make the package available. Official GitHub Releases are for release notes and subscriptions only. Do not upload assets manually or move an existing tag.

Forks outside Aides-Project publish their own GitHub Release with a verified ZIP and SHA-256 file. They use no official registry credentials and inherit no user permissions.

## License

[MIT](LICENSE). Retain the copyright and permission notice in copies.
