# MysticOS Technical Notebook Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Create a concise Vietnamese repo-level operations page for setting up, configuring, running, and checking MysticOS.

**Architecture:** Add one Markdown page under root `docs/operations`. Connect the practical setup path to existing maps and subsystem documentation; point to the detailed Command Center health-check rather than copying it. Record environment/CI mismatches and absent hook/script targets accurately.

**Tech Stack:** Markdown, PowerShell, npm, Vite, Vitest, Playwright, GitHub Actions.

**Spec:** `ui/command-center/docs/superpowers/specs/2026-10-26-mysticos-technical-notebook-design.md`

## Global Constraints

- Keep the page concise and in Vietnamese.
- Use verified paths, commands, versions, and workflow settings from this checkout.
- Identify case-sensitive path collisions in the Windows checkout.
- State that Node 24.18.x/npm 11.16.x are declared by the package while CI currently selects Node 22.
- Do not say `.githooks` or `scripts/verify.ps1` is available; neither exists in this checkout.
- Do not change app code, CI, hooks, or dependency versions as part of the notebook.

## Review Focus

- A clean Windows checkout with case-colliding paths needs a safe setup path.
- The root-level Project Atlas, Universe Map, Architecture Blueprint, and subsystem docs should be linked instead of duplicated.
- E2E instructions must note Playwright Chromium, server ports, and optional Reality Inspection environment variables.
- CI and package Node version mismatch must be visible.
- A declared hook installer must not be described as an installed hook when its target folder is absent.

---

### Task 1: Write the operations notebook

**Files:**
- Create: `docs/operations/mysticos-technical-notebook.md`
- Reference: `docs/PROJECT_ATLAS.md`, `docs/UNIVERSE_MAP.md`, `docs/📘 Architecture-Blueprint.md`
- Reference: `docs/architecture/kernel.md`, `docs/architecture/runtime.md`, `docs/architecture/plugin-runtime.md`, `docs/architecture/decision-engine.md`
- Reference: `ui/command-center/docs/operations/powershell-health-check.md`, `ui/command-center/package.json`, `ui/command-center/vite.config.ts`, `ui/command-center/vitest.config.ts`, `ui/command-center/vitest.e2e.config.ts`, `ui/command-center/src/test/e2e/ViteE2ERuntime.ts`, `.github/workflows/python-app.yml`

**Interfaces:**
- Consumes: existing maps, package scripts and engine constraints, optional Vite environment settings, E2E ports, and CI steps from the referenced files.
- Produces: one operator-facing page with checkout, setup, configuration, run/check commands, E2E notes, CI/hook status, and troubleshooting.

- [ ] Include only commands and settings present in this checkout.
- [ ] Write the page in setup order: maps, checkout, versions, `npm ci`, optional environment, `npm run dev`, lint/build/tests, focused E2E, CI, troubleshooting.
- [ ] Link to the detailed health-check and avoid reproducing its full check command list.
- [ ] Check Markdown links and run `git diff --check`; do not run the full test suite for this documentation-only change.
