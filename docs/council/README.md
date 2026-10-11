# MysticOS Council Field Manual

Purpose: one versioned operating guide for work on MysticOS from machine 1 and machine 2.
Status: initial baseline; machine-specific facts must be measured, not guessed.

## Operating rule

- Start each work session with .\scripts\council\council-start.ps1.
- End each work session with .\scripts\council\council-end.ps1.
- Read the latest handoff in SESSION-LOG.md.
- Git commit and current source are authoritative for code; this manual is authoritative for repeatable workflow.
- Do not assume the two machines have identical paths, tools, permissions, or runtime behavior.
- Never claim a check passed unless its command and actual result were observed.

## Start of session

1. Run the start script from the repository.
2. Confirm repository root, machine label, branch, commit, working-tree state, and available tools.
3. Read the latest handoff and identify one concrete objective.
4. Define evidence and completion criteria before editing.
5. If the working tree is dirty, inspect and preserve changes. Never reset or overwrite them to synchronize machines.
6. If the same branch was edited on the other machine, inspect local status and remote tracking before continuing.

## End of session

1. Stop at a clear checkpoint.
2. Run the end script and answer its prompts truthfully.
3. Review the appended entry in SESSION-LOG.md.
4. Run git diff --check and git status --short --branch.
5. Commit and push only after reviewing the full diff and confirming it contains intended changes.
6. On the other machine, fetch and inspect before switching or pulling. Never overwrite uncommitted work.

## Manual index

- ENVIRONMENTS.md — record and compare machine-specific setup.
- SKILLS-AND-TOOLS.md — tool inventory and evidence rules.
- COMMAND-REFERENCE.md — standard PowerShell commands.
- COUNCIL-ARCHITECTURE.md — investigation checkpoint, not a substitute for source code.
- SECURITY-CONTRACTS.md — fail-closed principles and test-evidence requirements.
- TROUBLESHOOTING.md — diagnostics before code changes.
- SESSION-LOG.md — chronological handoffs.
- scripts/council/ — start/end session scripts.

## Updating this manual

Update the relevant page when a repeatable command, environment fact, architecture contract, or troubleshooting procedure changes. Do not copy the full session log into every page. Keep secrets, tokens, credentials, personal access tokens, and private keys out of the repository and logs.

## Status vocabulary

- PASS: the specified check ran and passed.
- FAIL: the specified check ran and failed.
- BLOCKED: work cannot safely continue due to a known blocker.
- NOT VERIFIED: evidence is absent or the check was not run.
- IN PROGRESS: the objective is unfinished.

A blocked run is not a pass. A missing verifier is not proof that verification succeeded.

## Cross-machine verification

Machine 1 and machine 2 are separate physical computers and may have different local environments. Never infer that one machine shares the other's files, node_modules, installed tools, or runtime state.

Before comparing test results across machines, record on each machine:

- Computer name, repository root, current branch, and exact Git HEAD.
- Working-tree status; preserve all local changes.
- Node.js and npm versions.
- Actual locally installed Vitest version and the package.json declaration.
- Lockfile type and state.
- Exact test command, test counts, failures, duration, and actual process exit code.

Run project tests from the application directory that owns the relevant package.json and local dependencies. Do not accept an unexpected npx package-install prompt as proof that the project dependency is missing. Verify the local executable and declared version first.

Compare source commits before attributing different outcomes to environment differences. If commits differ, establish source parity before comparing behavior. If commits match, compare runtime versions, lockfiles, dependency installations, and exact commands.

Do not synchronize by resetting, cleaning, or overwriting either working tree. Fetch and inspect Git state before integrating changes from the other machine.

Current machine 1 evidence (2026-10-11): Vitest 4.1.10; CouncilEvidenceAuthorityEvaluator.test.ts completed with 12 passed and 2 failed; process exit code 1. The observed failures concern file-evidence reason precedence and the expected success reasons array. These are confirmed on this run only; machine 2 has not yet been compared against the same commit and environment.
