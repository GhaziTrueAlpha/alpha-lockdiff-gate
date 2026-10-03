# Lockfile Diff Policy Gate

> Dependency review is noisy because npm lockfile diffs mix real version jumps with registry, integrity, and metadata churn. This zero-dependency CLI parses lockfile v1 through v3, classifies entry changes, and blocks merges when changed packages violate registry, integrity, or semantic-version policies.

**Stack:** JavaScript (Node.js)

**Status:** v0.15.0 development checkpoint (2026-10-03)

## Recent checkpoints
- v0.10.0 (2023-07-23): prepare Wire first CLI diff run with text summary and policy gate implementation notes in DEVLOG
- v0.11.0 (2024-09-24): Wire first CLI diff run with text summary and policy gate
- v0.12.0 (2024-09-28): record Add report formatter, JSON payload, help flag, and repeatable policy options implementation notes...
- v0.13.0 (2026-04-17): Add report formatter, JSON payload, help flag, and repeatable policy options
- v0.14.0 (2026-09-25): Harden malformed lockfile errors and add downgrade and prerelease policy handling
- v0.15.0 (2026-10-03): capture Add node:test coverage for lock parsing, diff summaries, and semver classification implementation...

## Next milestone
- v0.16.0: Add node:test coverage for lock parsing, diff summaries, and semver classification
