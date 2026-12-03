# P5 Pre-push Verification — Windows Machine 1 and Machine 2

## Purpose

This guide standardizes the local P5 pre-push verification workflow across the two Windows development machines.

The helper script `scripts/pre-push-p5.ps1` is currently maintained as a local-only file. It is intentionally not committed by this guide. This document is tracked so both machines can retrieve the same instructions from `main`.

## Baseline and safety rules

- Work from `ui/command-center` on branch `main`.
- Before running checks, confirm the working tree and branch state:
  ```powershell
  git status --short --branch
  git rev-parse HEAD
  git rev-parse origin/main
  ```
- Do not assume the two machines have identical local files, build outputs, ignored files, or Git exclude rules.
- Do not commit or push automatically as part of verification.
- Do not modify CI workflows as part of this procedure.
- Do not enable production adapters, approve preregistration, activate production datasets, or execute production research.
- The API route validators described below are read-only contract/source checks. A pass is not production approval.

## Requirements

- Windows PowerShell 5.1 or later.
- Node.js and npm installed for the project.
- Project dependencies installed in `ui/command-center`.
- Local Vitest dependency expected to be `4.1.10`.
- The script invokes local executables directly:
  - `.\node_modules\.bin\prettier.cmd`
  - `.\node_modules\.bin\eslint.cmd`
  - `.\node_modules\.bin\vitest.cmd`

The script uses `$LASTEXITCODE` after native commands. PowerShell 5.1 does not expose `$PSNativeCommandUseErrorActionPreference`; its absence is expected and is not itself an error.

## Obtain the local helper script on Machine 1

Because `scripts/pre-push-p5.ps1` is local-only and excluded from Git on Machine 2, it will not arrive through `git pull`.

1. On Machine 2, locate the file at:
   `ui/command-center/scripts/pre-push-p5.ps1`.
2. Copy that exact file to the same relative path on Machine 1:
   `ui/command-center/scripts/pre-push-p5.ps1`.
3. Do not copy Machine 2's `release-metadata/` build artifacts to Machine 1 as part of this step. Each machine should generate and verify its own local build metadata.
4. On Machine 1, verify:
   ```powershell
   Test-Path .\scripts\pre-push-p5.ps1
   git status --short --branch
   ```
5. If the script appears as untracked, add a machine-local ignore rule as described below. Do not add it to the repository merely to make the status clean.

## Optional machine-local Git excludes

The repository's Git common directory may be above `ui/command-center`. Always use repository-relative paths in `.git/info/exclude`.

From `ui/command-center`, run:

```powershell
$exclude = git rev-parse --git-path info/exclude
Add-Content -Path $exclude -Value "`n/ui/command-center/scripts/pre-push-p5.ps1"
```

If local build metadata should also remain untracked and ignored, add:

```powershell
Add-Content -Path $exclude -Value "`n/ui/command-center/release-metadata/"
```

Verify each rule from `ui/command-center`:

```powershell
git check-ignore -v --no-index .\scripts\pre-push-p5.ps1
git check-ignore -v --no-index .\release-metadata\mysticos-build-integrity.json
git status --short --branch
```

The metadata check applies only if that file exists. An exclude rule is local to that machine; it is not committed or shared by Git. It does not untrack files already committed to the repository.

## Run the checks

Run commands from the `ui/command-center` directory.

### Daily environment diagnostic

```powershell
npm ls vitest
```

Confirm that the installed version is `vitest@4.1.10`. In this environment, prefer the script's direct `vitest.cmd` invocation rather than `npx vitest` or `npm exec -- vitest`.

### Targeted P5 checks

Pass the test files relevant to the current P5 work:

```powershell
.\scripts\pre-push-p5.ps1 -TestPath @(
    "src/features/mystic-number-lab/research/SnapshotRetentionPolicy.test.ts",
    "src/features/mystic-number-lab/research/ResearchPipelineRunCoordinator.test.ts",
    "src/features/mystic-number-lab/research/ResearchPipelineRunService.test.ts"
)
```

### Full Research regression

```powershell
$researchTests = @(
    Get-ChildItem .\src\features\mystic-number-lab\research -Filter *.test.ts -Recurse |
    ForEach-Object {
        Resolve-Path -Relative $_.FullName
    }
)

.\scripts\pre-push-p5.ps1 -TestPath $researchTests
```

The previously verified baseline at commit `031e8c51b2332d8ab9f30f4dbf8e878496280b61` was 46 test files and 473 tests. Treat that as a historical checkpoint, not a permanent expected count; tests may legitimately change as P5 evolves.

## What the script checks

The current local helper script performs these checks in order:

1. Confirms each supplied test path exists.
2. Collects changed tracked files between `origin/main` and `HEAD`, working-tree changes, and untracked non-ignored files.
3. Runs Git whitespace checks for committed-range and working-tree diffs.
4. Runs `npm ls vitest`.
5. Runs Prettier on changed supported files.
6. Runs ESLint on changed JavaScript/TypeScript files.
7. Runs the supplied Vitest test paths.
8. Runs the production API route inventory validator.
9. Runs the production API route source-map validator.
10. Runs the production API method-contract validator.

A successful run ends with:

```text
PRE-PUSH P5 CHECKS PASSED
```

The script does not commit or push. It does not run a production deployment. Review the script contents before executing a copied version, especially if the local script has changed since it was last reviewed.

## Interpreting results and troubleshooting

- Stop on the first failed check. Read the named check and its native exit code; do not treat partial output as a pass.
- If `npm ls vitest` reports a different version or missing dependency, resolve the dependency state before continuing.
- If Prettier or ESLint reports files, fix only the relevant formatting/lint issues and rerun the procedure.
- If Vitest fails, investigate the failing tests; do not weaken assertions or bypass the gate to obtain a green result.
- If a production API validator fails, treat it as a contract/source-map issue requiring review. Do not alter route approval or production configuration to silence it.
- PowerShell 5.1 may display native stderr as `NativeCommandError` in some contexts. The tested script run on Machine 2 completed successfully under PowerShell 5.1 and checked `$LASTEXITCODE`. If a future run stops unexpectedly, capture the full output and verify the failing process exit code before changing error handling.
- If Git reports an unexpected path or cannot resolve a path containing non-ASCII characters, run Git commands from the current repository directory instead of passing the path through `git -C`.

## Post-run checkpoint

After the script completes, record:

```powershell
git status --short --branch
git rev-parse HEAD
git rev-parse origin/main
```

If local build artifacts exist and a build-integrity checkpoint is required, verify them separately:

```powershell
(Get-FileHash .\release-metadata\mysticos-build-integrity.json -Algorithm SHA256).Hash.ToLower()
(Get-ChildItem .\dist -File -Recurse).Count
```

Compare the hash with the digest recorded in the matching local provenance file. Do not reuse Machine 2's digest as an expected value for a different build on Machine 1.

A local provenance result marked `UNANCHORED` means no external trust pin was supplied. Local hash consistency is not external authenticity or a signed release attestation.

## Current verified reference checkpoint

At commit `031e8c51b2332d8ab9f30f4dbf8e878496280b61`, Machine 2 completed:

- Full Research regression: 46 files / 473 tests passed.
- P5 pre-push helper: targeted 43-test run passed.
- Production API route inventory, source map, and method-contract validators passed.
- Build integrity manifest hash matched its provenance digest; 20 files were verified.
- Working tree was clean and `HEAD` matched `origin/main`.

These results describe that machine and that commit only. Machine 1 must run its own checks and must not assume Machine 2's build outputs or local artifacts are present.
