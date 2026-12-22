# GitHub for Aides

Development version 1.3.0 requires Aides 0.8.0 on the host and a paired app with native presentation 4. The published 1.0.0 package remains available for older apps.

Browse up to 15 recent open pull requests, check a head commit, read the discussion and post a comment after reviewing its destination and text. The component uses native Aides controls and the GitHub REST API. It never opens a browser, launches the GitHub CLI or asks a model to handle your token.

## Set up

1. Select this package in **Components → Official catalog**. The package uses Component Schema v1 and requires Aides 0.8.0 or later.
2. On the host Mac, open the Area’s component settings. Choose GitHub and connect an account for the exact service origin `https://api.github.com`. Use a fine-grained token limited to the intended repositories. Grant read access for [pull requests](https://docs.github.com/en/rest/pulls/pulls), [checks](https://docs.github.com/en/rest/checks/runs) and [issue comments](https://docs.github.com/en/rest/issues/comments). Enable comment creation only if needed.
3. Add a repository binding. Name the account and enter each repository as `owner/repo` on its own line. For the table, allow **Find recent open pull requests** and **Read a page of pull requests**. For details, also allow **Checks and comments**, **Read the latest check runs for a head commit** and **Read discussion comments**. Leave **Post one review comment** off for a read-only setup.
4. Add a Pull requests view, choose that exact connector binding and select the repository. Create another binding for a different account. Choose the view from the Area Dashboard. Opening it reads only the selected repository. Reload to refresh the table.
5. Use **Checks and comments** on a row to inspect its current head SHA and discussion. Rows may move across API pages while you browse. The view deduplicates them, stops when the requested count is reached and marks capped results as partial. Details include the first page of checks and up to 100 comments, truncated at 1,600 characters each.
6. To comment, expand the intended pull request, enter the comment and choose **Review and post…** on the intended row. Review the repository, PR number, account and body in the host approval prompt. On success Aides checks the HTTP 201 response, returned ID and matching body. If delivery is uncertain, inspect the discussion on GitHub before taking any further action. Never resubmit an uncertain write automatically.

Select a PR in the view to share a bounded reference with Chat. The Agent may request authorized reads and propose a separately approved comment. Check the account and exact head when switching repositories. It has no automatic access to a view, account, comment operation or chat history from another Area.

## Development

Read [AGENTS.md](AGENTS.md) and use Node.js 24.12 or later. The tests use synthetic inputs and a simulated SDK. They do not access GitHub.

```sh
git clone https://github.com/Aides-Project/components.git .aides-tools
git -C .aides-tools checkout --detach "$(awk -F@ '/uses: Aides-Project/{print $2}' .github/workflows/check.yml)"
node .aides-tools/cli/index.mts inspect
node .aides-tools/cli/index.mts validate
node .aides-tools/cli/index.mts test component test/fixtures/contracts.json
node --test test/*.test.mjs
node .aides-tools/cli/index.mts package
node .aides-tools/cli/index.mts verify dist/github-1.3.0.zip dist/github-1.3.0.zip.sha256
```

Set `AIDES_DESKTOP` to an isolated AidesDesktop executable. Run `node .aides-tools/cli/index.mts preview component views/pulls.json normal test/fixtures/preview.json` and repeat with empty, error and denied. For integration tests, set `AIDES_GITHUB_ZIP` to the absolute path of the final archive and run `AIDES_ENABLE_MLX=0 swift test --filter ComponentDeliveryTests` from the app checkout. This uses real host bindings and QuickJS with mock HTTP responses and temporary credentials.

[MIT license](LICENSE)

## Distribution

In an Aides version with signed catalog support, open **Components → Official catalog** and look for this package in the current official list. Check the source and version before confirming. Enable entries separately in an Area. Only isolated debug hosts may import a test ZIP.

Only a release maintainer may tag a reviewed commit on the protected default branch. Use a stable vX.Y.Z tag matching the manifest. Tag checks use read-only access. The [central publisher](https://github.com/Aides-Project/components/tree/main/registry) verifies the source identity, tag, commit and successful checks before signing a recommendation. A tag alone does not make the package available. Do not upload assets manually or move an existing tag.

Forks outside Aides-Project publish their own GitHub Release with a verified ZIP and SHA-256 file. They use no official registry credentials and inherit no user permissions.

## Component languages

Native presentation 4 requires Aides 0.8.0. Keep complete English source messages in
`component/locales/en.json`. Add a canonical language file such as `fr.json`
with the same keys. Missing translations use English. Keep IDs, option values,
paths, operation inputs, and approval details unchanged. Check coverage with
`node .aides-tools/cli/index.mts locales component` with the pinned tools checkout.

Use a disposable debug AidesServer and the [isolated developer flow](https://github.com/Aides-Project/components/blob/f03f5dccee3d99d7ae541014ed22cc97dadfaa89/docs/development.md#reproduce-an-isolated-installation) for ZIP checks. Production uses only the official signed catalog.
