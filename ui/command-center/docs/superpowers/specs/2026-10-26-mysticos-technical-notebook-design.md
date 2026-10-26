# MysticOS Technical Notebook — Design

## Intent

Create a concise Vietnamese operator page at the repository level so a maintainer can prepare the Windows environment, install dependencies, configure optional runtime settings, start MysticOS, and run local and CI checks.

## Goals and limits

- Cover repository checkout, Windows case sensitivity, Node/npm versions, dependency installation, optional environment variables, local startup, lint/build/test, Playwright E2E, CI, and first-response troubleshooting.
- Point readers to the existing Project Atlas, Universe Map, Architecture Blueprint, subsystem architecture notes, and Command Center PowerShell health-check; do not duplicate those maps or command listings.
- Record verified facts and known mismatches: package Node 24.18.x/npm 11.16.x versus CI Node 22; the `hooks:install` target `.githooks` is absent in this checkout; `scripts/verify.ps1` is absent.
- Keep the notebook short and operational. Do not change CI, hook configuration, or dependency versions.

## Constraints

- Document the observed boot dependency: `bootstrap()` initializes `WorldService` before `GenesisBoot()` registers worlds. The order was fixed in `ui/command-center/src/main.tsx`; the user subsequently reported both focused browser test files passing. Do not claim the complete suite passes.
- `MYSTICOS_REALITY_TARGET_URL` and `MYSTICOS_REALITY_ALLOWED_TARGET_HOSTS` are optional for the local Reality Inspection endpoint; the Vite plugin fails closed without both, while the E2E helper sets them for its local servers.
- Use repo-root documentation paths and links to existing maps, not a second architecture map.

## Approaches

1. **A short repo-level operator notebook (chosen):** one page under `docs/operations` covering setup through CI, linking to the maps and existing detailed command checks. This captures the main operational path without duplicating architecture.
2. **A broad architecture and subsystem guide:** restates Kernel, Council, Bí Cảnh, security, and runtime internals. This would overlap existing maps and be harder to keep current.

The first approach is recommended because MysticOS already has a Project Atlas, Universe Map, Architecture Blueprint, and subsystem architecture notes. The notebook should connect those references to practical setup and operation.

## Proposed page

Create `docs/operations/mysticos-technical-notebook.md`, written in Vietnamese, with these sections: existing maps; Windows checkout; tool versions and clean install; optional configuration; startup order; lint/type/build/test; focused Playwright E2E and ports; CI and hook status; troubleshooting and links to the detailed health-check.
