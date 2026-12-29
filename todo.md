# TODO

**Status (gates re-verified 2026-12-28): development paused; last code change
2026-11-29 (PR #18).** All gates green — `npm run typecheck`,
`npm run format:check`, `npm run build`, `npm test` (480/480 across 46 files),
the skills suite (28/28), and `npm run build:agent` / `npm run typecheck:agent`
all pass on Windows 10/11 (test suite run under Node 24, see the environmental
note below). CI (`.github/workflows/test.yml`) gates `main` on push across
node 20/22/24 × ubuntu/windows. 0 circular dependencies. `bun audit` reports 22
dependency advisories (1 critical, 5 high, 14 moderate, 2 low) — see Maintenance
notes. See [CHANGELOG.md](CHANGELOG.md) for what landed.

There is no committed work in progress. The items below were considered during
the hardening pass and **deliberately deferred** (each is a design trade-off,
an environmental artifact, or low value); they are recorded so they aren't
re-discovered as "new."

## Deferred by design (changing them is net-negative)

- **`src/index.ts` `outputSentToUser`** — after the agent sends partial output
  then errors, the cursor is left advanced (no rollback) to avoid re-sending
  earlier replies. Rolling back would reprocess the whole batch and duplicate
  messages. Correct trade-off.
- **Loop-crash container orphaning** — on an orchestrator crash, containers are
  left running on purpose (they survive restarts, are recovered by
  `cleanupOrphans` on next start, and self-terminate at `CONTAINER_TIMEOUT`).
  Reaping them on crash would lose recoverable work.

## Deferred — non-bugs in practice / low value

- **git `cwd: projectRoot` threading** — the skills-engine assumes
  `process.cwd() === projectRoot` (true for every entry point). Threading
  `projectRoot` through every git call + `merge.ts` is a large refactor; a
  partial fix would be worse (inconsistent cwd between calls). Leave consistent.
- **`skills-engine/lock.ts` PID-reuse** — a stale lock whose PID was recycled
  within the 5-min window is treated as held. Rare; a clean fix needs real
  process identity. Low priority.
- **Test coverage 60.7% (37/61 files)** — most untested files are `setup/` CLI
  steps, `scripts/`, and the `container/agent-runner/` package, which are
  exercised via the `/setup` and skill workflows rather than unit tests. Add
  unit tests here if coverage becomes a goal. (`docs/architecture/TEST_COVERAGE.md`)
- **11 "potentially unused exports"** (`docs/architecture/unused-analysis.md`) —
  public types + one internal helper (`readAllManifests` in
  `scripts/generate-ci-matrix.ts`). Informational, not dead code.

## Not a code defect (environmental)

- **path-remap `realpathSync` flake** — under heavy parallel test load on
  Windows, `fs.realpathSync` on a freshly-created temp dir can transiently fail
  (Defender). CI-safe (does not reproduce on Linux); no honest code fix.
- **Node ≥26 cannot build `better-sqlite3` 11.10.0** — the 11.10.0 release ships
  no win32 prebuild past ABI 131, and its source fails against Node ≥26 V8
  headers (`GetPrototype`/`GetIsolate` removed), so the 7 db-backed test files
  fail to import. CI compiles from source on node 20/22/24 and is unaffected.
  On a newer-Node host, run the suite with Node ≤24 and rebuild the binding
  (`node-gyp rebuild --target=<version>`); verified 2026-12-28: 480/480 under
  Node 24.

## Maintenance notes

- **Dependency advisories (measured 2026-12-28):** `bun audit` reports 22 in the
  locked tree (1 critical, 5 high, 14 moderate, 2 low), and says in-range upgrades
  are available via `bun audit fix`. Not applied here — lockfile changes are their
  own tested change. This supersedes the old "0 npm-audit vulnerabilities" claim.
- Regenerate the architecture/coverage reports after structural changes:
  `npx tsx tools/create-dependency-graph/create-dependency-graph.ts --include-tests`
  (needs `js-yaml` in the tool's `node_modules`: `npm install` in
  `tools/create-dependency-graph/`).
- If `npm run build:agent` ever dirties the tree again, a stale
  `container/agent-runner/node_modules/nanoclaw` symlink is back — `npm ci`
  (which the script now uses) clears it.

## 2026-08-22 — five-axis pass (Bun migration)

Assessed on speed · stability · reliability · security · maintainability while migrating
the package manager and test driver to Bun. All assessed axes closed.

- ~~**Stability — RESOLVED (was logged UNRESOLVED above; that entry is superseded).**
  The intermittent `1 failed | 475 passed` was hunted down by re-running with the
  reporter output CAPTURED, and caught on the 4th run:
  `fetch-upstream.test.ts > adds upstream remote when none exists`,
  `Test timed out in 15000ms`. Not a mystery — the test let the script run a REAL
  `git fetch` against https://github.com/qwibitai/nanoclaw.git, so its result depended
  on how fast GitHub refused. Fixed by a git `insteadOf` rewrite onto the local bare
  repo the suite already seeds. Network removed, not the timeout widened. 4/4 on three
  consecutive runs. **Lesson: capture the reporter output on the FIRST failure** —
  losing it is what made this look unresolvable for a whole session.~~
  (done, 83218bd2 + b461727a)

- ~~**Maintainability — fixed.** `format:check` was failing on 3 files
  (`src/db.ts`, `skills-engine/uninstall.ts`, `skills-engine/update.ts`) with
  pre-existing drift, unrelated to the migration. This went unnoticed because **this
  repo's Actions are disabled**, so no gate has run on a push; a disabled gate is how
  drift accumulates invisibly.~~ (done, addb3da1)
  Reformatted (union-type line wrapping only, no semantic change). The disabled-gate
  gap closed the same month: `.github/workflows/test.yml` gates `main` on push since
  79f14a0a (2026-08-14).
- ~~**Reliability — unverifiable here.** CI cannot verify this repo until Actions are
  enabled.~~ (done, 79f14a0a + 7064dad9 — push gate landed 2026-08-14)
  Every rewritten CI command was exercised locally instead:
  `bun install --frozen-lockfile`, `bun run typecheck`, `bun run format:check`,
  `bun run build`, `bun run test` — all exit 0.
- **Speed / Security — not assessed.** Out of scope for a package-manager change; no
  claim made either way.
