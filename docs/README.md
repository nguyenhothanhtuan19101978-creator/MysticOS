# Documentation
MysticOS technical documentation.

## P1-A2 — Lottery Evidence Capture / Windows Supervisor

Use these records when resuming the M1 credential and Supervisor work:

- [Current cross-machine handoff](../HANDOFF_MYSTICOS.md) — latest checkpoint, verified state, permissions boundary and next task.
- [Worker credential DPAPI migration record](../ui/command-center/tools/mystic-lottery-evidence-capture/P1_A2_WORKER_CREDENTIAL_DPAPI_MIGRATION_RECORD.md) — detailed migration design, ACL, M1 evidence, source references and token-only next step.
- [Feature README](../ui/command-center/tools/mystic-lottery-evidence-capture/README.md) — current P1-A2 feature status.
- [Node production composition and broker contract](../ui/command-center/tools/mystic-lottery-evidence-capture/P1_A2_NODE_PRODUCTION_COMPOSITION_AND_BROKER_CONTRACT.md) — protocol, identity, broker and credential-store contract (§9.8).

Current checkpoint: Worker credential migration and real Supervisor-context DPAPI read probe **PASS**; P1-A2 overall remains **OPEN / NOT PASS / PRODUCTION BLOCKED**. No Worker process or capture was launched.

<!-- P1-A2-M1-TOKEN-DIAGNOSTIC-2026-12-27 -->
## Latest P1-A2 M1 checkpoint — 2026-12-27

DPAPI credential migration and Supervisor-context credential read probe passed. Subsequent real Worker token-only acquisition FAILED CLOSED on enabled SID S-1-2-1 (Console Logon), despite Release build and synthetic token-policy smoke passing.

The token diagnostic captured TokenUser, primary group RID 513, SessionId 0, AuthenticationId and all 12 TokenGroups SID/Attributes. Event 4624 correlation confirmed Logon Type 4 (Batch). M1 is WORKGROUP / not domain joined; enabled S-1-5-15 (This Organization) is unexplained and must not be accepted by guesswork. Preserve fail-closed policy and investigate special SID provenance before any allowlist change.

- [Current cross-machine handoff](../HANDOFF_MYSTICOS.md) — current machine evidence and authorization boundary.
- [Worker credential DPAPI migration record](../ui/command-center/tools/mystic-lottery-evidence-capture/P1_A2_WORKER_CREDENTIAL_DPAPI_MIGRATION_RECORD.md) — detailed credential and token-only evidence.
- [Feature README](../ui/command-center/tools/mystic-lottery-evidence-capture/README.md) — concise feature status.
- [Node production composition and broker contract](../ui/command-center/tools/mystic-lottery-evidence-capture/P1_A2_NODE_PRODUCTION_COMPOSITION_AND_BROKER_CONTRACT.md) — broker and token-policy contract (§9.9).

Overall status: OPEN — NOT PASS — PRODUCTION BLOCKED. No Worker process, Node launch or live capture was executed; service remains Stopped.
