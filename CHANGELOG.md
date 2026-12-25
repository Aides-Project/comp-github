# Changelog

## 1.3.0 · Unreleased

- Show checks and discussion independently. Preserve authorized results on partial failures and distinguish a fork with no matching runs from unavailable checks.
- Keep personal access token bindings. Add explicit GitHub App selection on a compatible host. Existing permissions do not transfer to a new connection.
- Require the selected head SHA in comment proposals. Hide unauthorized posting controls and show English or Simplified Chinese status messages on supported clients.
- Use bound resource fields and paginated reads. Add scoped PR references and approved Agent comments. Review new callers on upgrade. No local data migration.

## 1.2.0 · Unreleased

Use shared English and Simplified Chinese messages with native presentation 3. Requires Aides 0.7.0. Existing data and permissions are unchanged.

## 1.1.0 · Unreleased

- Select a pull request before composing a comment and keep checks, destination and approval together.
- Require Aides 0.6.0 and a paired client with native presentation 2. Existing data keeps its format.

## 1.0.0

- Bind a repository to an account and read open pull requests with bounded pagination.
- Inspect checks and discussion with one approved read-only action.
- Add opt-in comment creation with a separate approval and response verification.
- Add a manual review Skill, native view and synthetic fixtures.
