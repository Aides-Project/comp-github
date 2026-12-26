# Changelog

## 1.4.0

### Added

- Review the selected repository, pull request number and head commit in
  Chat. See available check runs and their outcomes separately from the
  discussion. Private checks appear as unknown when access is unavailable.
- Select a repository from a GitHub App installation on a compatible host.
  Existing personal access token bindings stay in place. Permissions do
  not transfer to a new connection.
- Read up to three pages of checks. See separate status messages for checks
  and discussion in English or Simplified Chinese.

### Fixed

- Keep authorized results visible when the other read fails or a later page
  is unavailable. Reserve space for both sections even with long escaped text.
- Distinguish a successful read with no checks for a fork’s head from
  unavailable checks. Mark incomplete PR lists and clipped results.

### Security

- Require the selected head SHA in comment proposals and hide posting
  controls when the operation is unavailable.

### Upgrade

- Requires Aides 0.8.3 with Chat summary support. Existing grants remain
  separate. Showing a summary never posts a comment or requests new data.

## 1.3.0

### Added

- Share a selected pull request reference with Chat and let the Agent propose
  a discussion comment for separate approval.

### Changed

- Use the bound repository owner and name for GitHub requests and declare
  pagination for reads.

### Upgrade

- Review which operations the view and Agent can call. No local data
  migration is needed.

## 1.2.0

### Changed

- This development milestone introduced shared English and Simplified
  Chinese messages with native presentation 3 on Aides 0.7.0. Existing data
  and permissions stayed unchanged.

## 1.1.0

### Changed

- This development milestone moved the comment form into the selected
  pull request so checks, destination and approval stay together.

### Upgrade

- The view required Aides 0.6.0 and a paired client with native presentation 2.
  Existing data kept its format.

## 1.0.0

### Added

- Bind a repository to an account and read open pull requests with bounded pagination.
- Inspect checks and discussion with one approved read-only action.
- Add opt-in comment creation with a separate approval and response verification.
- Add a manual review Skill, native view and synthetic fixtures.
