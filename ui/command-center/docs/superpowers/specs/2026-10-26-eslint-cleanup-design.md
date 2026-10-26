# ESLint Cleanup Design

## Status

Approved by the user on 2026-10-26.

## Intent

Make the full `ui/command-center` ESLint run pass on branch `test/pr12-integrated`, while preserving the program's current behavior and keeping the existing ESLint rules enabled.

## Current State

The confirmed baseline is 263 errors and 0 warnings across 238 files. Rule totals are:

- `@typescript-eslint/no-explicit-any`: 213
- `@typescript-eslint/no-unused-vars`: 22
- `@typescript-eslint/no-empty-object-type`: 11
- `no-useless-assignment`: 9
- `@typescript-eslint/no-unused-expressions`: 4
- `no-fallthrough`: 3
- `prefer-const`: 1

`npm run lint` originally failed to locate `eslint` even though the local executable existed. The lint script now calls the installed ESLint entry point through Node, avoiding Windows script-path resolution differences.

## Goals

- Resolve all reported ESLint errors in the command-center package.
- Preserve runtime behavior and public data contracts wherever possible.
- Keep the current ESLint configuration and rules intact; do not suppress findings or exclude legacy files.
- Leave the working tree free of unrelated edits and generated artifacts.
- Confirm both PowerShell and npm lint commands exit successfully and report their exact command and result.

## Non-Goals

- Re-architect modules or rename public APIs for style alone.
- Change lint severity, add blanket ignores, or replace `any` with unvalidated `unknown` solely to silence ESLint.
- Run the full test suite or claim full-system verification; this task's acceptance check is ESLint. If a lint fix requires a behavior change, stop and agree on a focused test for that change first.
- Change the repository's case-sensitive checkout setup or its unrelated npm audit findings.

## Approaches Considered

1. **Fix the code findings directly (selected).** Replace `any` with the narrowest honest type, or `unknown` plus runtime narrowing when data is genuinely dynamic; remove or make unused values meaningful; replace empty interfaces with appropriate aliases or real members; simplify assignments and expressions; make switch exits explicit. This addresses the actual errors without weakening the gate.
2. **Disable rules or exclude legacy files.** This is faster but hides errors and would not satisfy the requested clean lint run.
3. **Fix only recently changed files.** This leaves the branch-wide lint command failing and does not meet the requested scope.

## Design Constraints

- Do not change `eslint.config.js` to reduce or bypass the current rules.
- For each `any`, inspect the surrounding contract and consumers before selecting a replacement type; preserve compatibility and runtime semantics.
- Remove an unused parameter only when the implementation and interface allow it; do not add underscore prefixes because the current configuration still reports underscore-prefixed unused parameters.
- Preserve intentional switch behavior with explicit `break`, `return`, or a narrowly justified fallthrough comment where the rule permits it.
- Keep the lint script portable by invoking the local ESLint entry point through Node, without changing lint configuration or runtime behavior.
- Preserve all existing user files and avoid blanket staging.

## Verification

- Run the full ESLint check in PowerShell: `node_modules/.bin/eslint.cmd .`.
- Run the package check: `npm run lint`.
- Final acceptance: ESLint reports 0 errors and 0 warnings with exit code 0.
- Recheck `git status` and inspect the full diff to ensure only intended source/config changes are present.
- The package's `verify` command currently points to `scripts/verify.ps1`, which is absent from this checkout; do not treat the command as a passing system-health check.

## Risks

- The 213 `any` findings are spread across many files and may encode intentionally loose contracts. Replacements need local consumer inspection to avoid accidental API or behavior changes.
- Some unused parameters may be required by interfaces or callback signatures; their names alone do not establish that they can be removed.
- The current checkout has case-sensitive path settings to represent README files whose names differ only by case; avoid moving this repo or altering those files during lint work.

## Latest PowerShell and Health Check

- `& .\node_modules\.bin\eslint.cmd .` completed successfully in PowerShell.
- `npm run lint` completed successfully after the package script was updated to call the local ESLint entry point through Node.
- ESLint reported 0 errors and 0 warnings.
- `npm run verify` could not start because the referenced `scripts/verify.ps1` file is absent from this checkout.
- The earlier TypeScript build check was not clean: it reported repository-wide missing modules/exports and type errors, and could not write TypeScript build metadata under `node_modules/.tmp`. Overall project health therefore remains unverified beyond the passing lint checks.
