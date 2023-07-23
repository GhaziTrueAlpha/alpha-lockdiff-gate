# Lockfile Diff Policy Gate

> Dependency review is noisy because npm lockfile diffs mix real version jumps with registry, integrity, and metadata churn. This zero-dependency CLI parses lockfile v1 through v3, classifies entry changes, and blocks merges when changed packages violate registry, integrity, or semantic-version policies.

**Stack:** JavaScript (Node.js)

**Status:** v0.10.0 development checkpoint (2023-07-23)

## Recent checkpoints
- v0.5.0 (2022-04-02): Flatten legacy v1 nested dependency trees into install-path entries
- v0.6.0 (2022-04-07): outline Compute field-level diffs for added, removed, and changed packages implementation notes in DEVLOG
- v0.7.0 (2022-05-25): Compute field-level diffs for added, removed, and changed packages
- v0.8.0 (2023-01-27): Classify semantic version changes and expose parseSemver
- v0.9.0 (2023-07-13): Evaluate blocked registry hosts, missing integrity hashes, and major bumps
- v0.10.0 (2023-07-23): prepare Wire first CLI diff run with text summary and policy gate implementation notes in DEVLOG

## Next milestone
- v0.11.0: Wire first CLI diff run with text summary and policy gate
