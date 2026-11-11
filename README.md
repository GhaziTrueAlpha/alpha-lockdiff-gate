# Lockfile Diff Policy Gate

> Dependency review is noisy because npm lockfile diffs mix real version jumps with registry, integrity, and metadata churn. This zero-dependency CLI parses lockfile v1 through v3, classifies entry changes, and blocks merges when changed packages violate registry, integrity, or semantic-version policies.

**Stack:** JavaScript (Node.js)

**Status:** v0.19.0 development checkpoint (2026-11-11)

## Recent checkpoints
- v0.14.0 (2026-09-25): Harden malformed lockfile errors and add downgrade and prerelease policy handling
- v0.15.0 (2026-10-03): capture Add node:test coverage for lock parsing, diff summaries, and semver classification implementation...
- v0.16.0 (2026-10-22): Add node:test coverage for lock parsing, diff summaries, and semver classification
- v0.17.0 (2026-10-24): summarize Add policy unit tests and CLI JSON integration fixtures implementation notes in DEVLOG
- v0.18.0 (2026-11-01): Add policy unit tests and CLI JSON integration fixtures
- v0.19.0 (2026-11-11): review Finalize CLI file error handling, equals-style flags, and malformed fixture tests implementation...

## Next milestone
- v1.0.0: Finalize CLI file error handling, equals-style flags, and malformed fixture tests
