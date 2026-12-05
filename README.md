# Lockfile Diff Policy Gate

Dependency review is noisy because npm lockfile diffs mix real version jumps with registry, integrity, and metadata churn. This zero-dependency CLI parses lockfile v1 through v3, classifies entry changes, and blocks merges when changed packages violate registry, integrity, or semantic-version policies.

**Stack:** JavaScript (Node.js)  
**Edition:** Public  
**Maintainer:** Alpha Insiders

## Features
- Normalizes npm lockfile v2/v3 packages maps and flattens legacy v1 nested dependencies
- Classifies version changes as major, minor, patch, prerelease, downgrade, or unknown
- Flags blocked hosts, missing integrity hashes, and policy failures with text or JSON output

## Quick start
```bash
node src/cli.js old-lock.json new-lock.json --block-host registry.example.test --fail-on-major --require-integrity [--json]
```

## Project layout
- `CHANGELOG.md`
- `LICENSE`
- `README.md`
- `VERSION`
- `docs/DEVLOG.md`
- `package.json`
- `src/cli.js`
- `src/diff.js`
- `src/lockfile.js`
- `src/policy.js`
- `src/report.js`
- `test/fixtures/new-lock.json`
- `test/fixtures/not-json.lock`
- `test/fixtures/old-lock.json`
- `test/lockdiff.test.js`

## Versioning
This repository follows a versioned commit timeline: each commit in the history records a concrete milestone, starting from 0.1.0 up to v1.0.0. See `CHANGELOG.md` for the full release timeline.

## License
MIT © 2026 Alpha Insiders
