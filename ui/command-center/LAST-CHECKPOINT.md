# MysticOS — LAST CHECKPOINT

## Date
2026-12-03

## Project
MysticOS / Mystic Number Lab — P5 research and evidence-ingestion work.

P3 is complete. Continue from P5; do not restart P3 work.

## Repository and branch
- Repository: `nguyenhothanhtuan19101978-creator/MysticOS`
- Branch: `main`
- Last verified application commit before this checkpoint update:
  `1a8659ffe3b318b605eac0ad987e3b8ecf16cf9f`
- Commit message: `fix(ci): format evidence capture worker tests`
- Change pushed directly to `origin/main`.

## Current CI status
- Workflow: MysticOS CI
- Run: [47041834168](https://github.com/nguyenhothanhtuan19101978-creator/MysticOS/actions/runs/47041834168)
- Run number: 3278
- Trigger: push to `main`
- Head SHA: `1a8659ffe3b318b605eac0ad987e3b8ecf16cf9f`
- Last observed status: `pending`
- Conclusion: not available yet. Do not record CI as passed until the run completes successfully.

## Latest local verification
On Machine 2, after running Prettier on
`tools/mystic-lottery-evidence-capture/LotteryEvidenceCaptureWorker.test.ts`:

- Prettier check: PASS — “All matched files use Prettier code style!”
- `git diff --check`: no whitespace errors.
- Targeted Vitest: 1 file passed, 14 tests passed.
- The only local modified file reported was
  `tools/mystic-lottery-evidence-capture/LotteryEvidenceCaptureWorker.test.ts`.
- The line-ending LF/CRLF message was a Git warning, not a formatting failure.
- That formatted file was then committed and pushed to `main` in
  `1a8659ffe3b318b605eac0ad987e3b8ecf16cf9f`.

Earlier verification on the preceding evidence-capture revision
`7ce68063278bb02b806ac7aff31434eef9ef1d78`:
- 7 test files passed, 55 tests passed.
- Production build passed.
- Build integrity and independent provenance checks passed.
- Trust anchor was `UNANCHORED`; local integrity is not an external authenticity guarantee.
These earlier results do not replace CI verification for the latest commit.

## Work completed in P5
- AZ24 XSMB draw-result capture request/manifest contracts are in place.
- AZ24 is treated as a secondary source, for corroboration only.
- Draw-result capture is constrained to the AZ24 XSMB profile and approved host allowlist.
- Worker transport enforces the allowed redirect hosts before DNS resolution.
- Capture manifests preserve draw date and parser provenance.
- Review status remains `pending_review`; capture does not approve evidence or create an approved draw result.
- Offline tests use synthetic fixtures. No live AZ24 collection was performed.

## Safety and scope boundaries
- Do not start live HTTP capture, approve candidates, or enable Production Research without separate explicit approval.
- Do not treat AZ24 as an official or sole authoritative source.
- Do not turn pending evidence into a `RegionalLotteryDraw` automatically.
- Reuse the existing evidence-capture worker, immutable store, attempt ledger, audit sink, and network policy; do not create a second capture worker.

## Machine and environment notes
- Machine 2 checkout path previously used:
  `T:\\MysticOs Máy 2\\ui\\command-center`
- Machine 1 checkout path previously used:
  `D:\\MysticOs-Máy 1\\ui\\command-center`
- Node: `v24.18.0`
- npm: `11.16.0`
- Vitest: `4.1.10`
- Daily environment check from `ui/command-center`:
  `npm ls vitest`
- In this PowerShell environment, `npx vitest` and `npm exec -- vitest` were not resolving the executable reliably. Use:
  ` .\\node_modules\\.bin\\vitest.cmd `
  (remove the leading space when running), e.g.:
  ` .\\node_modules\\.bin\\vitest.cmd run tools\\mystic-lottery-evidence-capture\\LotteryEvidenceCaptureWorker.test.ts`

Machine 2 has local-only exclusions in `.git/info/exclude` for:
- `ui/command-center/scripts/pre-push-p5.ps1`
- `ui/command-center/release-metadata/mysticos-build-integrity.json`
- `ui/command-center/release-metadata/mysticos-build-provenance.json`

Do not copy machine-generated release metadata from Machine 2 to Machine 1.

## Resume / switch-machine procedure
On the destination machine, open the existing checkout and run these commands from the repository root (adjust the path to that machine):

```powershell
git status --short --branch
git branch --show-current
git remote -v
git fetch origin
git switch main
git pull --ff-only
git rev-parse HEAD
git rev-parse origin/main
```

Confirm the branch is `main`, the working tree is clean, and local `HEAD` matches `origin/main`. If there are local changes, inspect them before pulling; do not discard or overwrite them blindly.

Then enter `ui/command-center` and verify the toolchain:

```powershell
node --version
npm --version
npm ls vitest
.\\node_modules\\.bin\\prettier.cmd --check --end-of-line auto tools\\mystic-lottery-evidence-capture\\LotteryEvidenceCaptureWorker.test.ts
.\\node_modules\\.bin\\vitest.cmd run tools\\mystic-lottery-evidence-capture\\LotteryEvidenceCaptureWorker.test.ts
```

Expected local toolchain: Node `v24.18.0`, npm `11.16.0`, Vitest `4.1.10`. Expected targeted test result: 1 file / 14 tests passed. Check the GitHub Actions run above separately; do not infer CI status from local tests.

## Next action
1. Check whether CI run `47041834168` has completed; inspect the formatting step first.
2. If formatting passes, review the remaining CI jobs and fix any independently reported failures.
3. On the destination machine, confirm a clean `main) checkout at the latest `origin/main`.
4. Resume P5 evidence-ingestion work only after confirming the current CI and repository state.

## Stop point
This is a machine-switch checkpoint. Do not initiate live source capture or Production Research during the handoff.
