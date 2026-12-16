# Writing

This Aides component edits a supplied paragraph. Install the validated ZIP locally, enable Edit prose in one Area and select it in a Chat. Try the synthetic paragraph in [the fixture](test/fixtures/edit.json). The Skill needs no network, script or file permission.

## Develop a component

Create a repository with **Use this template**. Clone the generated repository and use Node.js 24.12 or later for development. Read [AGENTS.md](AGENTS.md) for the full checklist. Keep all runtime files under component/ and all development files outside it.

~~~sh
git clone https://github.com/Aides-Project/components.git .aides-tools
git -C .aides-tools checkout --detach "$(awk -F@ '/uses: Aides-Project/{print $2}' .github/workflows/check.yml)"
node .aides-tools/cli/index.mts validate
node --test test/*.test.mjs
node .aides-tools/cli/index.mts package
node .aides-tools/cli/index.mts verify dist/*.zip dist/*.sha256
~~~

For this example the output is dist/writing-1.0.0.zip. Inspect and install the final ZIP in an isolated workspace before tagging a version. See [the public specification](https://github.com/Aides-Project/components/tree/main/specifications/v1) for capabilities and package limits.
