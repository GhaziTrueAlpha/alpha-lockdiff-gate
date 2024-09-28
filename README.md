# Lockfile Diff Policy Gate

> Dependency review is noisy because npm lockfile diffs mix real version jumps with registry, integrity, and metadata churn. This zero-dependency CLI parses lockfile v1 through v3, classifies entry changes, and blocks merges when changed packages violate registry, integrity, or semantic-version policies.

**Stack:** JavaScript (Node.js)

**Status:** v0.12.0 development checkpoint (2024-09-28)

## Recent checkpoints
- v0.7.0 (2022-05-25): Compute field-level diffs for added, removed, and changed packages
- v0.8.0 (2023-01-27): Classify semantic version changes and expose parseSemver
- v0.9.0 (2023-07-13): Evaluate blocked registry hosts, missing integrity hashes, and major bumps
- v0.10.0 (2023-07-23): prepare Wire first CLI diff run with text summary and policy gate implementation notes in DEVLOG
- v0.11.0 (2024-09-24): Wire first CLI diff run with text summary and policy gate
- v0.12.0 (2024-09-28): record Add report formatter, JSON payload, help flag, and repeatable policy options implementation notes...

## Next milestone
- v0.13.0: Add report formatter, JSON payload, help flag, and repeatable policy options
