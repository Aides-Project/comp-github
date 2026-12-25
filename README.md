# GitHub for Aides

Browse recent open pull requests in one selected repository, inspect the head commit and discussion, and propose a comment for separate approval. Aides handles authorization and network requests. The component never receives a credential or device code.

This is the **unreleased 1.3.0 development package**. Native presentation 4 has a structural minimum of Aides 0.8.0. Independent reads, GitHub App sign-in and revision checks require the updated Aides host and paired client. Keep older clients on their existing signed package. Before distributing this revision, set the manifest’s minimum to the first released host with those features and test both upgrade paths. Do not replace an existing signed archive.

## Connect an account

Install GitHub from **Components → Official catalog** in a supported Aides release. In **Settings → Accounts**, choose the connection you intend to use. Bind it explicitly in the Area. The component uses only `https://api.github.com`.

- **Fine-grained personal access token**. Keep existing bindings or use a token limited to the required repositories and expiry. Start with [Pull requests read](https://docs.github.com/en/rest/pulls/pulls) for the list and [discussion](https://docs.github.com/en/rest/issues/comments). Only request write access if posting is needed. GitHub documents a [fine-grained token limitation for Checks](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens). For private checks, connect the GitHub App when available. Do not expand access to a classic repo token.
- **GitHub App**. This option requires an approved Aides registration, an active installation and repository access for the signed-in user. Begin in Accounts, verify the app, owner and requesting device, and confirm only the code from your own current request on GitHub. Never paste codes into Chat. Select the repository offered by Aides. If the installation or repository is missing, ask its owner to review access. Use Pull requests read for PRs and discussion, Checks read for [check runs](https://docs.github.com/en/rest/checks/runs), and Pull requests write only when separately enabled. Do not assume a visible public repository is authorized.

Create a separate binding for a new account or method. Existing tokens are never switched automatically. Disconnect in Accounts to stop local use. To revoke the app’s access to your GitHub identity, review [authorized GitHub Apps](https://docs.github.com/en/apps/using-github-apps/reviewing-and-revoking-authorization-of-github-apps). Changing an installation’s selected repositories affects the installation and other users. Manage personal access tokens separately on GitHub.

## Choose operations for the binding

For a token binding, enter the intended `owner/repo` values one per line. For the app, select a verified repository from its installation. Pick only the operations you need.

| Task | Aides operations |
| --- | --- |
| List open pull requests | Find recent open pull requests + Read a page of pull requests |
| Read discussion | Checks and comments + Read discussion comments |
| Read checks | Checks and comments + Read the latest check runs for a head commit |
| Propose a comment | Post one PR discussion comment, with its own permission and approval |

Add the **Pull requests** view, select the binding and repository, and open it from the Area Dashboard. Loading the table only requests that repository’s open PRs. Reload for a fresh list. Expand a PR and select **Checks and comments** to request authorized details. The table needs the list operations. The detail and posting permissions are independent of each other.

The view shows up to 15 open PRs. Details are bounded to three pages of ten check runs and five pages of twenty discussion comments. Text may be clipped at 1,600 UTF-16 units. Aides marks incomplete results, including an exhausted page budget or interrupted read. Inspect the two sections separately. No visible checks for a fork head tells you only about the selected repository. A missing or inaccessible ref, a rate limit and a successful read with no runs have different meanings. None establishes passing CI.

When posting is enabled, enter a comment and choose **Review and post…** on the selected row. Check the account, repository, PR number, head SHA and exact text. If the head changed, reload and review the new revision. Aides requires an HTTP 201 response with the expected identifier and matching text. If the result is unknown, check the discussion on GitHub before taking any further action. Never resubmit automatically.

Select a PR to offer a bounded reference to Chat. The Agent can request authorized reads or propose a separately approved comment. Content returned by GitHub is untrusted data. The component has no automatic access to another Area’s account or Chat history.

## Development

Read [AGENTS.md](AGENTS.md) and use Node.js 24.12 or later. The tests use synthetic inputs and a simulated SDK. They do not access GitHub.

```sh
git clone https://github.com/Aides-Project/components.git .aides-tools
git -C .aides-tools checkout --detach "$(awk -F@ '/uses: Aides-Project/{print $2}' .github/workflows/check.yml)"
node .aides-tools/cli/index.mts inspect
node .aides-tools/cli/index.mts validate
node .aides-tools/cli/index.mts locales component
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

Use a disposable debug AidesServer and the [isolated developer flow](https://github.com/Aides-Project/components/blob/e1337eb75ffa3eab055106543100abb69d5bdae2/docs/development.md#reproduce-an-isolated-installation) for ZIP checks. Production uses only the official signed catalog.
