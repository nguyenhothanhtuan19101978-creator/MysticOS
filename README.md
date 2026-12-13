# MysticOS

**MysticOS Enterprise AI Operating System**

MysticOS is a modular TypeScript-based application platform for AI-assisted workflows, evidence handling, identity and access services, operational tooling, and governed decision support. Repository presence does not imply that every subsystem is integrated, enabled, or approved for production.

## Project structure

The primary application workspace is `ui/command-center`. It contains the user-facing application, shared platform code, service integrations, tests, operational scripts, and architecture/continuity documentation.

Major capability areas represented in the repository include:

- **Command Center and AI workflows** — application surfaces and orchestration features.
- **Council and governance** — decision-support workflows and Founder-controlled approval boundaries.
- **Identity and access** — Founder Authentication and Zalo-related authentication services.
- **Reality Proof and evidence** — evidence contracts, verification components, and trust-boundary documentation.
- **Mystic Number Lab and Lottery Evidence Capture** — capture, audit, recovery, immutable evidence storage, and lifecycle coordination.
- **Excel services** — workbook inspection, encryption, and lookup capabilities.
- **Operations and verification** — Windows-oriented scripts, diagnostics, tests, and build-integrity tooling.

These are repository-level capability areas, not a statement that every feature is production-connected.

## Technology

The command-center workspace is primarily TypeScript and uses the Node.js, Vite, and Vitest toolchain. Consult the workspace package manifest and development protocol for exact supported versions, scripts, and verification requirements.

## Development and verification

Before changing code or configuration:

1. Read [the continuity handoff](ui/command-center/docs/continuity/MYSTICOS_HANDOFF.md).
2. Read [the development protocol](ui/command-center/docs/MYSTICOS_DEVELOPMENT_PROTOCOL.md).
3. Inspect the current branch, working tree, and exact source relevant to the task.
4. Select T1, T2, or T3 verification according to change scope and risk.
5. Report only checks that actually ran, with their scope and result.

A targeted test pass is not full-system verification. A successful build or unit test is not proof of production security, runtime attestation, deployment readiness, or external service availability.

## Current release boundary

**Production deployment and browser/public API exposure are not approved by this overview.** The production API inventory remains inventory-only and explicitly denies routes pending separate route-by-route review. The continuity handoff records known quiescence/recovery policy constraints and the current implementation checkpoint. Do not enable live capture, schedulers, production composition, or public ingress based only on source presence or tests.

## Canonical project records

- [Continuity handoff](ui/command-center/docs/continuity/MYSTICOS_HANDOFF.md)
- [Development protocol](ui/command-center/docs/MYSTICOS_DEVELOPMENT_PROTOCOL.md)
- [Production API route inventory](ui/command-center/docs/PRODUCTION_API_ROUTE_INVENTORY.md)
- [Reality Evidence Contract](ui/command-center/docs/architecture/REALITY_EVIDENCE_CONTRACT.md)

## Governance

Founder approval remains the final authority for product and deployment decisions. Automation and the Council may analyze, recommend, verify, and execute only within explicitly authorized boundaries.
