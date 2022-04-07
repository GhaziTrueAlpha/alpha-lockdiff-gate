# Lockfile Diff Policy Gate

> Dependency review is noisy because npm lockfile diffs mix real version jumps with registry, integrity, and metadata churn. This zero-dependency CLI parses lockfile v1 through v3, classifies entry changes, and blocks merges when changed packages violate registry, integrity, or semantic-version policies.

**Stack:** JavaScript (Node.js)

**Status:** v0.6.0 development checkpoint (2022-04-07)

## Recent checkpoints
- v0.1.0 (2019-12-16): Initialize lockdiff-gate package metadata and CLI banner
- v0.2.0 (2020-02-11): Parse lockfile v2 and v3 packages maps into normalized lock entries
- v0.3.0 (2020-02-16): record Flatten legacy v1 nested dependency trees into install-path entries implementation notes in DEVLOG
- v0.4.0 (2020-02-25): document Flatten legacy v1 nested dependency trees into install-path entries implementation notes in DEVLOG
- v0.5.0 (2022-04-02): Flatten legacy v1 nested dependency trees into install-path entries
- v0.6.0 (2022-04-07): outline Compute field-level diffs for added, removed, and changed packages implementation notes in DEVLOG

## Next milestone
- v0.7.0: Compute field-level diffs for added, removed, and changed packages
