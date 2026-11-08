# MysticOS Mainline Integration Governance

**Document type:** Operational governance ledger and integration policy  
**Status:** Draft — initial GitHub inventory captured 2026-11-09; requires maintainer review  
**Owner:** Repository maintainers (must assign an accountable owner per integration item)  
**Source of truth:** `main`  
**Policy:** No branch is merged, deleted, rebased, or abandoned solely because it appears in this inventory.

## 1. Purpose and non-goals

This ledger prevents long-lived, ownerless, unreviewed, or disconnected branches from silently becoming alternate sources of truth. It establishes a controlled path from branch creation through review, integration, post-merge verification, and closure.

This document does **not** authorize bulk-merging branches, deleting branches, force-pushing, rewriting history, or treating source presence as proof of test success. All branch and PR decisions require review of current GitHub state and the relevant code.

## 2. Mainline rules

1. `main` is the only canonical integration baseline.
2. Every active branch MUST have a purpose, accountable owner, base commit, target PR (or documented reason no PR is appropriate), dependencies, acceptance criteria, test evidence, and review-by date.
3. Every code change intended for `main` MUST enter through a pull request targeting `main`, unless maintainers document a narrowly scoped exception.
4. PRs targeting another feature branch MUST identify the parent integration and MUST NOT be treated as integrated into `main`.
5. A branch MUST NOT be merged because it is ahead by a large commit count. Integration is by reviewed, dependency-aware units with file-level and semantic overlap checks.
6. A green historical CI run is not sufficient. Required checks must pass for the current PR head against the current base.
7. After each merge, verify the resulting `main` commit and run the required post-merge regression checks before starting dependent merges.
8. No force push, reset, rebase, branch deletion, or bulk cleanup is authorized by this policy. Preserve checkpoints, backups, worktrees, and untracked user data until explicitly reviewed.
9. Branch closure is a recorded decision: `MERGED`, `SUPERSEDED`, `ABANDONED`, or `RETAINED`. Never silently delete an unexplained branch.
10. A source file or test file existing in GitHub is not evidence that the test ran or passed. Record command/workflow run, commit SHA, result, and date.

## 3. Required branch lifecycle

| State | Meaning | Required next action |
|---|---|---|
| `PLANNED` | Purpose and acceptance criteria approved; work not started | Assign owner and base |
| `ACTIVE` | Work in progress | Keep branch synchronized by controlled PR updates |
| `READY_FOR_REVIEW` | Scope and tests complete | Open/update PR to `main` |
| `BLOCKED` | Dependency, security, or test blocker | Record blocker, owner, and next review date |
| `APPROVED` | Review and required checks complete | Merge only after current-base validation |
| `MERGED` | Change is on `main` | Verify post-merge state and close branch |
| `SUPERSEDED` | Another branch/PR replaces this work | Link replacement and preserve evidence |
| `ABANDONED` | Maintainer explicitly stops the work | Record reason and preservation decision |
| `RETAINED` | Checkpoint/backup intentionally retained | Mark read-only and state why |

No branch may remain `ACTIVE`, `BLOCKED`, or `READY_FOR_REVIEW` without an owner and a next-review date.

## 4. Required integration record

Create one record per independently reviewable integration unit:

```yaml
integration_id: INT-NNN
title:
source_branch:
source_head_sha:
base_branch: main
base_sha_at_review:
owner:
state: PLANNED
purpose:
included_scope: []
excluded_scope: []
dependencies: []
related_pr:
acceptance_criteria: []
required_checks: []
evidence:
  - check:
    commit_sha:
    workflow_or_command:
    result:
    completed_at:
security_review:
rollback_or_recovery:
decision:
decision_by:
decision_at:
post_merge_main_sha:
next_review_at:
```

Do not fill unknown fields with guesses. Use `UNKNOWN` and create an explicit investigation task.

## 5. PR merge gates

A PR targeting `main` may be approved only when all applicable gates are satisfied:

- Scope is bounded and the changed-file list is understood.
- Base is current or the PR has been revalidated against the latest `main`.
- No unexplained generated files, secrets, local artifacts, backups, or unrelated formatting churn.
- TypeScript/type checks, lint, build, and relevant tests pass.
- Persistence, concurrency, restart, and failure-recovery tests exist and pass for changes that affect those boundaries.
- Security-sensitive changes have explicit threat-boundary review.
- Integration tests cover dependencies between previously separate changes.
- CI evidence identifies the exact head SHA and is current.
- Review comments and required approvals are resolved.
- Rollback/recovery behavior is documented for high-risk changes.

For durable queues, idempotency, and authentication, source inspection alone is insufficient. Verify real storage/runtime wiring and process-restart/concurrency behavior.

## 6. Initial integration workstream for the current backlog

The following are **proposed work units**, not merge approvals:

| ID | Workstream | Initial source | Initial status | Required evidence / exit condition |
|---|---|---|---|---|
| INT-001 | Durable Council intent queue and boot wiring | `fix/council-work-durable-intent-queue` | `BLOCKED` pending complete audit | IndexedDB transaction behavior, claim/lease recovery, boot wiring, E2E restart and failure recovery |
| INT-002 | Reality inspection durable idempotency | `fix/council-work-durable-intent-queue` | `BLOCKED` pending security/runtime validation | File store atomic reservation, encryption, concurrency, crash/restart, provider acknowledgement, operation-ID authorization scope |
| INT-003 | Council continuation execution and ledger | `fix/council-work-durable-intent-queue` | `BLOCKED` pending production wiring review | Ledger implementation and injection, stable operation identity, acknowledge-failure separation, stale-worker fencing, per-action side-effect idempotency |
| INT-004 | Founder Authentication D.5.1–D.5.13 | `fix/council-work-durable-intent-queue` and related security branches | `BLOCKED` pending consolidated diff and tests | Credential, rate-limit, host/proxy/origin, cookie/session, HTTP exception boundary, security regression suite |
| INT-005 | D.5.14 durable session persistence | `feat/d5-14-founder-auth-session-persistence` | `PLANNED` — ADR/design only | SQLite implementation, process A-to-B persistence, restart, concurrent capacity, logout/resolve race, credential invalidation |
| INT-006 | Mainline stabilization and release gate | `main` plus approved integration PRs | `PLANNED` | Full required CI, build, type/lint, regression, runtime smoke tests, post-merge verification |

Do not merge the 299-commit durable-intent branch as one indivisible unit without proving that the units above are dependency-coherent and independently testable. The final decomposition may change after commit/file/semantic overlap analysis.

## 7. Initial GitHub inventory snapshot (2026-11-09)

The repository API returned **51 branches** and **18 pull requests** in the initial inventory. This is a point-in-time snapshot, not a statement that every branch is active or obsolete. All branches below remain preserved pending classification.

### 7.1 Branch inventory

| Branch | Initial classification |
|---|---|
| `automation/council-reality-branch-matrix` | `UNCLASSIFIED` — inspect purpose, PR, and ancestry |
| `automation/reality-evidence-ci` | `UNCLASSIFIED` — inspect purpose, PR, and ancestry |
| `checkpoint/before-council-3d-fix-20261028-092820` | `CHECKPOINT` — preserve; inspect provenance |
| `checkpoint/council-daily-20261014` | `CHECKPOINT` — preserve; inspect provenance |
| `checkpoint-015.1-before-request-response` | `CHECKPOINT` — preserve; inspect provenance |
| `council-autonomous-evidence-0146` | `UNCLASSIFIED` — inspect purpose, PR, and ancestry |
| `council-daily-work-016` | `UNCLASSIFIED` — inspect purpose, PR, and ancestry |
| `diagnostic/reality-renderability-20261105` | `DIAGNOSTIC` — preserve findings; determine whether still active |
| `docs/capability-governance-baseline` | `PR #6` — open draft, base main |
| `docs/council-field-manual` | `PR #1` — open draft, base council-daily-work-016 |
| `feat/d5-14-founder-auth-session-persistence` | `PR/ADR REVIEW REQUIRED` — design-only branch observed; compare with security branch |
| `feat/jev-advisory-capability` | `UNCLASSIFIED` — inspect purpose, PR, and ancestry |
| `feat/reality-evidence-contract` | `PR #2` — open draft, base docs/council-field-manual |
| `fix/baseline-typescript-lint-github` | `PR #18` — merged to main |
| `fix/bicanh-runtime-invocation-async` | `UNCLASSIFIED` — inspect purpose, PR, and ancestry |
| `fix/council-bicanh-file-content-live` | `PR #17` — merged to main |
| `fix/council-decision-context-e2e-timeout` | `UNCLASSIFIED` — inspect purpose, PR, and ancestry |
| `fix/council-reality-ci-target-push` | `PR #8` — closed/merged into feature branch, not main |
| `fix/council-reality-propagation-test` | `PARENT/BASE BRANCH` — inspect dependent PRs |
| `fix/council-reality-test-provider-injection` | `PR #7` — closed/merged into feature branch, not main |
| `fix/council-runtime-drain-cancellation` | `UNCLASSIFIED` — inspect purpose, PR, and ancestry |
| `fix/council-runtime-drain-followup` | `UNCLASSIFIED` — inspect purpose, PR, and ancestry |
| `fix/council-work-crash-concurrency-regression` | `UNCLASSIFIED` — inspect purpose, PR, and ancestry |
| `fix/council-work-durable-intent-queue` | `INT-001/002/003 SOURCE` — 299 commits ahead of main at initial compare; do not bulk merge |
| `fix/eslint-baseline` | `UNCLASSIFIED` — inspect purpose, PR, and ancestry |
| `fix/eslint-clean-main` | `UNCLASSIFIED` — inspect purpose, PR, and ancestry |
| `fix/eslint-repair-20261023` | `PR #11` — merged to main |
| `fix/machine2-checkpoint-baseline-20261027` | `CHECKPOINT` — preserve; inspect provenance |
| `fix/reality-3d-readiness-browser-evidence` | `PR #16` — merged to main |
| `fix/reality-proof-assessment-contract` | `PR #9` — open, base fix/council-reality-propagation-test |
| `fix/reality-proof-attestation-integration` | `PR #10` — open draft, base fix/council-reality-propagation-test |
| `fix/recommendation-playwright-allowlist` | `PR #4` — open, base automation/reality-evidence-ci |
| `fix/recommendation-reality-proof-wiring` | `PR #5` — open draft, base fix/council-reality-propagation-test |
| `fix/remove-case-colliding-readme-paths` | `UNCLASSIFIED` — inspect purpose, PR, and ancestry |
| `fix/restore-missing-command-tools-20261027` | `PR #14` — merged to main |
| `fix/test-discovery-ci` | `PR #12` — merged to main |
| `integration/reality-proof-checkpoint-integrated` | `INTEGRATION/CHECKPOINT` — preserve; inspect ancestry and scope |
| `machine1-014.3-014.5-checkpoint` | `CHECKPOINT` — preserve; inspect provenance |
| `main` | `CANONICAL` — initial SHA `385c7dc68641852838409a8a2182dec9d9c018e0` |
| `mui-002-unified-core` | `UNCLASSIFIED` — inspect purpose, PR, and ancestry |
| `mysticos-operations-domain` | `UNCLASSIFIED` — inspect purpose, PR, and ancestry |
| `recovery/restore-deleted-files-20261031` | `RECOVERY` — preserve; inspect provenance and PR |
| `recovery/restore-infrastructure-20261024` | `PR #13` — open draft to main; review before superseding |
| `security/d5-14-auth-session-persistence` | `D.5.14 BASELINE CANDIDATE` — same SHA as durable-intent base at snapshot; compare with feat branch |
| `security/founder-credential-auth` | `UNCLASSIFIED` — inspect scope and relationship to D.5.1–D.5.14 |
| `security/playwright-runtime-lifecycle-hardening-20261101` | `PR #15` — merged to main |
| `sprint-2-layout` | `UNCLASSIFIED` — inspect purpose, PR, and ancestry |
| `sync/reality-proof-20261025` | `UNCLASSIFIED` — inspect purpose, PR, and ancestry |
| `test/pr12-integrated` | `CHECKPOINT/INTEGRATION` — same SHA as recovery branch at snapshot; inspect provenance |
| `transfer/machine2-spatial-20261027` | `TRANSFER/CHECKPOINT` — preserve; inspect provenance |
| `ui-reconstruction-clean` | `UNCLASSIFIED` — inspect purpose, PR, and ancestry |

### 7.2 Pull request inventory

| PR | State at snapshot | Head → Base | Initial action |
|---|---|---|---|
| #18 | Closed, merged | fix/baseline-typescript-lint-github → main | Verify merge commit and post-merge CI |
| #17 | Closed, merged | fix/council-bicanh-file-content-live → main | Verify merge commit and post-merge CI |
| #16 | Closed, merged | fix/reality-3d-readiness-browser-evidence → main | Verify merge commit and post-merge CI |
| #15 | Closed, merged | security/playwright-runtime-lifecycle-hardening-20261101 → main | Verify merge commit and post-merge CI |
| #14 | Closed, merged | fix/restore-missing-command-tools-20261027 → main | Verify merge commit and post-merge CI |
| #13 | Open, draft | recovery/restore-infrastructure-20261024 → main | Review overlap with current main and governance/CI files |
| #12 | Closed, merged | fix/test-discovery-ci → main | Verify merge commit and post-merge CI |
| #11 | Closed, merged | fix/eslint-repair-20261023 → main | Verify merge commit and post-merge CI |
| #10 | Open, draft | fix/reality-proof-attestation-integration → fix/council-reality-propagation-test | Decide parent integration or retarget after dependency audit |
| #9 | Open | fix/reality-proof-assessment-contract → fix/council-reality-propagation-test | Decide parent integration or retarget after dependency audit |
| #8 | Closed, merged | fix/council-reality-ci-target-push → fix/council-reality-propagation-test | Not a mainline merge; inspect parent PR chain |
| #7 | Closed, merged | fix/council-reality-test-provider-injection → fix/council-reality-propagation-test | Not a mainline merge; inspect parent PR chain |
| #6 | Open, draft | docs/capability-governance-baseline → main | Coordinate with this mainline governance proposal; avoid duplicate policy |
| #5 | Open, draft | fix/recommendation-reality-proof-wiring → fix/council-reality-propagation-test | Decide parent integration or retarget after dependency audit |
| #4 | Open | fix/recommendation-playwright-allowlist → automation/reality-evidence-ci | Decide parent integration or retarget after dependency audit |
| #3 | Open, draft | automation/reality-evidence-ci → feat/reality-evidence-contract | Decide parent integration or retarget after dependency audit |
| #2 | Open, draft | feat/reality-evidence-contract → docs/council-field-manual | Decide parent integration or retarget after dependency audit |
| #1 | Open, draft | docs/council-field-manual → council-daily-work-016 | Decide parent integration or retarget after dependency audit |

PR states and branch heads are a snapshot. Re-fetch before making any merge, retarget, close, or deletion decision.

## 8. Branch protection and repository settings

The branch-list response marked `main` as `protected: false` at inventory time. A direct branch-protection read returned 403 due to integration permissions, and the rulesets endpoint returned 403 because the repository/account does not expose that feature to this connection. Therefore, protection configuration is **not fully verified**.

Maintainers MUST manually verify GitHub Settings → Branches / Rulesets and configure, where available:

- Require pull requests before merging.
- Require current-base approval and required CI checks.
- Block force pushes and branch deletion on `main`.
- Require conversation resolution.
- Restrict direct pushes to `main`.
- Require CODEOWNERS review for security/authentication and persistence-sensitive paths.

Do not claim these settings are active until a maintainer confirms them in GitHub.

## 9. Immediate next actions

1. Assign a maintainer/owner to this governance ledger and approve the lifecycle policy.
2. Review this PR and coordinate with existing PR #6 (capability governance) and PR #13 (repository recovery/governance/CI restoration).
3. Verify branch protection and required status checks in repository settings.
4. Refresh the 51-branch / 18-PR inventory; classify every branch as active, checkpoint, merged, superseded, abandoned, or retained.
5. Build an ancestry + patch-equivalence + file-overlap + semantic-dependency matrix for the unmerged branches.
6. Break the durable-intent backlog into reviewed integration units; do not merge its 299 commits as one batch.
7. Open narrowly scoped PRs targeting `main`; record exact test and CI evidence.
8. Verify `main` after every merge and update this ledger in the same PR or a linked governance update.

## 10. Explicitly out of scope for this PR

- No application source changes.
- No branch deletion or rewriting.
- No merge of the durable-intent branch.
- No claim that tests have run or passed.
- No claim that branch protection is configured.
- No automatic retargeting or closing of existing PRs.

This PR establishes the control process and an initial snapshot. It does not itself certify the code backlog.
