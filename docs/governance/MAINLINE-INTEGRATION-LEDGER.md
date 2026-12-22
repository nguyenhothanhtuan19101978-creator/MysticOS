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


## 11. Second-pass ancestry comparison (2026-11-09)

The following comparisons were made directly against `main` at `385c7dc68641852838409a8a2182dec9d9c018e0`. Ahead/behind counts are commit-graph results. For comparisons returning 300 file entries, the API response is capped/truncated; do not treat the returned file list as a complete changed-file inventory.

| Branch | Ahead | Behind | Compare status | Initial disposition |
|---|---:|---:|---|---|
| `fix/council-work-durable-intent-queue` | 299 | 0 | ahead | Keep as source archive; decompose into INT-001/002/003; no bulk merge |
| `feat/d5-14-founder-auth-session-persistence` | 300 | 0 | ahead | Contains the 299-commit Council base plus ADR; isolate ADR change from inherited base |
| `security/d5-14-auth-session-persistence` | 299 | 0 | ahead | Same observed SHA as the durable-intent base at snapshot; not an independent D5.14 implementation |
| `security/founder-credential-auth` | 1992 | 86 | diverged | Freeze integration; extract only verified auth-specific commits after ancestry and patch-equivalence analysis |
| `fix/reality-proof-attestation-integration` | 2477 | 86 | diverged | Do not merge branch wholesale; inspect PR #10 and isolate net-new commits |
| `fix/reality-proof-assessment-contract` | 2381 | 86 | diverged | Do not merge branch wholesale; inspect PR #9 and isolate net-new commits |
| `fix/council-reality-propagation-test` | 2385 | 86 | diverged | Parent-chain candidate; reconstruct parent PR chain before any retarget |
| `fix/council-reality-test-provider-injection` | 2380 | 86 | diverged | PR #7 merged to feature parent, not main; compare its patch against parent and main |
| `fix/council-reality-ci-target-push` | 2376 | 86 | diverged | PR #8 merged to feature parent, not main; do not equate closed PR with mainline integration |
| `fix/recommendation-reality-proof-wiring` | 2408 | 86 | diverged | PR #5 is parent-based; isolate required code and rebase plan only after dependency review |
| `automation/reality-evidence-ci` | 2365 | 86 | diverged | PR #3 is parent-based; inspect workflow scope and current CI before extraction |
| `feat/reality-evidence-contract` | 2354 | 86 | diverged | PR #2 is parent-based; review contract against current main architecture |
| `docs/council-field-manual` | 2155 | 86 | diverged | PR #1 is parent-based; extract documentation only after current-main reconciliation |
| `recovery/restore-infrastructure-20261024` | 6 | 72 | diverged | PR #13 requires careful recovery review; never merge the old branch wholesale |
| `fix/council-runtime-drain-cancellation` | 4 | 3 | diverged | Small candidate; inspect exact 13-file diff and resolve 3-commit divergence |
| `fix/council-runtime-drain-followup` | 1 | 3 | diverged | Dependent follow-up; compare against cancellation branch and main before integration |
| `fix/council-work-crash-concurrency-regression` | 3 | 0 | ahead | Best small candidate for focused review; still require tests and semantic overlap checks |
| `fix/bicanh-runtime-invocation-async` | 3 | 3 | diverged | Small candidate; reconcile 3-commit divergence and inspect exact tests |
| `fix/council-decision-context-e2e-timeout` | 13 | 3 | diverged | Related to runtime lifecycle work; compare against drain branches to avoid duplicate/conflicting changes |
| `fix/restore-missing-command-tools-20261027` | 0 | 27 | behind | Already represented by merged PR #14; retain as historical reference, not an integration source |

### 11.1 What the comparison proves — and does not prove

- The durable-intent branch is a clean descendant of the current main baseline by commit ancestry, but it is still a 299-commit integration unit with 76 changed files in the compare response. Clean ancestry does not establish that a bulk merge is safe.
- The D5.14 feature branch is one commit beyond the durable-intent base at this snapshot, but comparing it directly with main yields the entire inherited 300-commit history. Review its one-commit delta separately; do not treat the branch as a 300-commit D5.14 feature.
- The old Reality Proof / Founder Auth branches have substantial divergence. Their PRs may contain useful patches, but their branch tips are not safe integration units.
- PRs #7 and #8 being merged means they were merged into their feature base, not necessarily into `main`. Integration status must be determined by ancestry/patch-equivalence against main, not PR state alone.
- Small branches are candidates for focused review, not automatic approvals.

### 11.2 Next extraction sequence

1. Inspect the 3-commit `fix/council-work-crash-concurrency-regression` patch and tests against current main; decide whether to open a narrow PR.
2. Compare the 4-ahead/3-behind drain-cancellation branch with the 1-ahead/3-behind follow-up and 13-ahead/3-behind decision-context timeout branch; identify shared commits and conflicting edits.
3. For the durable-intent branch, generate a commit-by-commit and path-by-path matrix; split the 76-file scope into independent units and trace production wiring.
4. For D5.14, review only the ADR commit delta above the durable-intent base; keep runtime persistence implementation as a separate future work item.
5. For old Reality Proof and Founder Auth branches, use PR patches and patch-equivalence to salvage specific changes. Do not merge their divergent branch tips.
6. Re-run all comparisons after any PR merge or main update; this section is a dated snapshot, not a live dashboard.


## 12. Execution log after initial snapshot

### 2026-11-09 — governance and first focused code-review PRs

| Item | Result | Evidence / limits |
|---|---|---|
| Governance PR | [PR #19](https://github.com/nguyenhothanhtuan19101978-creator/MysticOS/pull/19), Draft, targets main | Branch `governance/mainline-integration-control-20261109`; latest head `67d5b0e84415a3db7a3b35bb20fe34a2535f1529`; one documentation file |
| Focused concurrency PR | [PR #20](https://github.com/nguyenhothanhtuan19101978-creator/MysticOS/pull/20), Draft, targets main | Source `fix/council-work-crash-concurrency-regression`; head `f01fe454ac21b6424ddb9d6bc492d2357a061b49`; 3 commits, 2 files |
| PR #19 current mergeability | GitHub reports mergeable | Draft remains open; mergeability is not approval and not permission to merge |
| PR #19 checks | Two checks were in progress at last observation | Command Center tests/lint/build and Python tests/lint; no passing result claimed |
| PR #20 checks | Not verified after creation | Require current-head CI and review; no tests run by this audit |
| Main branch protection | GitHub branch metadata reports `protected: false` and protection disabled | Treat as a critical governance gap; enable through repository Settings if available. No settings write was performed |
| Rulesets visibility | API returned 403 | Cannot verify ruleset state through this connection |

### 12.1 PR #20 review boundary

The proposed lock in `CouncilAutonomousActivation` shares one in-flight activation promise for callers using the same activation object. The tests cover concurrent callers and two runtimes sharing that same object. It does not establish cross-instance fencing when separate activation objects share one queue, and it does not replace durable queue claims, leases, or provider-side idempotency. Keep PR #20 Draft until those boundaries and CI are reviewed.

### 12.2 Immediate maintainer action

The repository currently reports `main` as unprotected. A maintainer with repository administration rights should configure PR-required merges, required CI checks, no force-push, and no branch deletion for `main`. This connection did not expose a write action for branch protection, so no protection setting was changed here. Re-check the setting after a maintainer applies it.


## 13. Priority override — Council durable intent queue and D.5.14 (2026-11-09)

The maintainer explicitly prioritized these two source branches. They supersede the earlier suggestion to work on smaller unrelated branches first.

### 13.1 Parent integration review

- Parent source: `fix/council-work-durable-intent-queue`
- Draft umbrella PR: [#21](https://github.com/nguyenhothanhtuan19101978-creator/MysticOS/pull/21), base `main`
- Base SHA: `385c7dc68641852838409a8a2182dec9d9c018e0`
- Head SHA: `908e8bd1c19a3eed7d419d2df8afc1dea019e7cd`
- Compare: 299 ahead, 0 behind; 76 files; 8,719 additions and 383 deletions.
- PR #21 is an umbrella review surface only. It is Draft and explicitly not merge-ready.

The 76 changed paths are grouped as follows:

| Group | Files | Additions | Deletions |
|---|---:|---:|---:|
| Council queue / activation / continuation | 20 | 3,058 | 24 |
| Reality inspection idempotency / recovery | 22 | 2,508 | 29 |
| Founder authentication D.5.1–D.5.13 | 18 | 2,579 | 0 |
| Working memory persistence/runtime | 7 | 440 | 323 |
| Boot / kernel / E2E / build wiring | 6 | 127 | 5 |
| Other contracts | 3 | 7 | 2 |

### 13.2 Child D.5.14 review

- Source: `feat/d5-14-founder-auth-session-persistence`
- Draft dependent PR: [#22](https://github.com/nguyenhothanhtuan19101978-creator/MysticOS/pull/22)
- Base: `fix/council-work-durable-intent-queue` at `908e8bd1c19a3eed7d419d2df8afc1dea019e7cd`
- Head: `b1871545cd78028317a76af6c7b9c86d671b7b2d`
- Compare: exactly 1 commit ahead, 0 behind; 1 ADR file; 61 additions.
- The ADR is a proposal only. It contains no SQLite implementation, session-store wiring, or process-level A-to-B proof.

### 13.3 Required sequence

1. Review the parent branch by bounded workstream, not as one 299-commit merge.
2. Validate the Council queue/activation and boot path first, including transaction semantics, claim leases, recovery, and stale-worker fencing.
3. Validate Reality idempotency separately from Reality recovery authorization/audit.
4. Validate continuation ledger production injection and prove that it prevents duplicate side effects; an audit ledger alone is not exactly-once execution.
5. Validate Working Memory persistence and all boot/build/E2E integration.
6. Review Founder Auth D.5.1–D.5.13 as a security-sensitive independent workstream.
7. Only after parent integration reaches main, retarget child PR #22 to main and review D.5.14 against the actual merged session-service contract.
8. Implement D.5.14 only after ADR approval; require process restart and cross-process tests before production use.

### 13.4 Current disposition

- PR #21: `DRAFT / AUDIT ONLY / NOT APPROVED TO MERGE`.
- PR #22: `DRAFT / DEPENDENT ON PR #21 / ADR ONLY`.
- No source branch has been merged, retargeted, rewritten, or deleted.
- No tests are claimed to have run in this execution.


## 14. Source-level blockers found in the priority branches (2026-11-09)

These are review findings from source inspection, not test failures. They block promotion of PR #21 from Draft until resolved or explicitly accepted with evidence.

### INT-001 — Durable queue / activation

| Finding | Source evidence | Required action |
|---|---|---|
| Claim token and lease expiry protect queue state transitions, but do not fence an old worker's external side effects after its lease expires and another worker reclaims the intent. | `IndexedDbCouncilWorkIntentQueue.mutateClaim()` rejects stale owner/token/expired lease; `CouncilAutonomousActivation.activateNext()` only logs a failed/errored lease renewal and continues the active work loop. | Introduce a cancellation/fencing contract at the execution boundary; a worker that loses its lease must stop before further side effects. Test lease expiry during a blocked provider call and competing reclaim. |
| Work completion and queue acknowledgement share one try/catch. An acknowledgement exception enters the work-failure path and attempts release, although work may already have completed. | `CouncilAutonomousActivation.activateNext()` wraps `workLoop.invoke`, lifecycle transition, and `acknowledge` in one try/catch. | Separate execution failure from post-completion acknowledgement failure. Preserve completed result/checkpoint; do not release a completed intent merely because ack failed. Test ack rejection after successful work and restart recovery. |
| The queue is IndexedDB/browser-origin scoped, not a cross-device/server database. | `IndexedDbCouncilWorkIntentQueue` uses browser IndexedDB and BroadcastChannel. | Document same-origin/profile durability only. Do not describe this as multi-machine or server-side shared persistence. |

### INT-002 / INT-003 — Reality idempotency and continuation ledger

| Finding | Source evidence | Required action |
|---|---|---|
| The continuation ledger defaults to in-memory in the production work-loop constructor. | `CouncilWorkLoop` default parameter constructs `InMemoryCouncilContinuationOperationLedger`; no IndexedDB ledger is wired in `BootSequence`. | Add explicit production composition/injection and boot-time initialize/close lifecycle; fail closed if durable ledger is required but unavailable. Prove the actual singleton used by production. |
| The ledger explicitly detects replay but does not suppress execution. | `CouncilWorkLoop` comment says replay is observed and execution remains enabled; `CouncilWorkContinuationExecutor.execute()` still dispatches the action. | Do not claim exactly-once execution. Add provider-side idempotency for every side-effecting action or redesign the action protocol around durable effect acknowledgement. |
| Lease fencing is not passed to continuation providers. | Executor accepts operationId, but no lease owner/token/fencing epoch is passed to queryBus actions; Reality Inspection receives operationId only. | Bind effect execution to current claim/fencing token and verify it at the side-effect boundary. |
| Reality idempotency store is process-restart durable but single-host file storage. IN_PROGRESS is intentionally not auto-reclaimed. | `CouncilRealityInspectionFileIdempotencyStore` uses exclusive file reservation, AES-256-GCM and atomic rename; unresolved reservation returns outcome-unknown. | Keep single-host limitation explicit; define an operator recovery protocol for unknown outcomes; test disk-full, permission, process-kill and key-rotation behavior. |
| Operation IDs are opaque hashes, but the canonical identity must be reviewed for principal/requester scope. | The operation identity is derived from continuation identity and a request fingerprint; the fingerprint currently includes workId/checkpoint/objective/question/resource but not an explicit authenticated principal. | Prove root/work IDs are unforgeable and principal-bound, or add a principal/tenant scope to the canonical identity and authorization check before returning a stored artifact. |
| Invocation currently converts provider errors to a generic unavailable response; a null provider artifact has a synthetic sentinel-success path. | `CouncilBicanhRealityInspectionInvocation.invoke()` catches provider errors and returns `available:false`; it also synthesizes a Council evidence sentinel when the provider returns null. | Preserve typed store/unknown-outcome/authorization failures to the caller. Prohibit synthetic success for keyed/durable operations; test all error classes end-to-end. |

### INT-004 — Founder Auth D.5.1–D.5.13

| Finding | Source evidence | Required action |
|---|---|---|
| The async HTTP server callback has no request-level error boundary around session-store/authentication awaits. | `FounderAuthenticationHttpHandler.ts` passes an async callback to `createServer`; calls to `sessions.resolve()` and `sessions.login()` are not enclosed by a top-level try/catch. | Add a request-scoped exception boundary, avoid writing after headers/end, log redacted diagnostics, and test authenticator/store rejection without unhandled rejection. |
| Session state is process-local and intentionally disappears on restart. | `FounderAuthenticationSessionService.ts` stores SHA-256 token digests in a process-local `Map`. | This is the D.5.14 dependency; do not call sessions durable until PR #22's ADR is implemented and process-boundary tests pass. |
| Rate limiting is also process-local. | `FounderAuthenticationRateLimiter` is a bounded in-memory limiter. | Keep this limitation explicit; D.5.14 session persistence does not make rate limiting distributed. |

### 14.1 Current technical disposition

- INT-001: `BLOCKED — lease fencing and ack failure separation`.
- INT-002: `BLOCKED — outcome propagation and principal scope proof`.
- INT-003: `BLOCKED — durable ledger production wiring and side-effect deduplication`.
- INT-004: `BLOCKED — HTTP exception boundary and security test evidence`.
- INT-005: `PLANNED — ADR-only; no implementation`.

No source changes were made to resolve these findings in this audit. Each must become a bounded code PR with regression tests and exact-head CI evidence.
