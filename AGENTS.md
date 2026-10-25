# MysticOS repository instructions

Before making changes in this repository:

1. Read ui/command-center/docs/continuity/MYSTICOS_HANDOFF.md.
2. Read ui/command-center/docs/MYSTICOS_DEVELOPMENT_PROTOCOL.md.
3. Read the relevant architecture document, especially
   ui/command-center/docs/architecture/REALITY_EVIDENCE_CONTRACT.md for
   Reality Proof, evidence, attestation, or authority-gate work.
4. Verify the actual repository root, branch, HEAD, working tree, and remote
   state. Treat handoff commit IDs and test results as historical until checked.
5. Preserve untracked files, diagnostic outputs, backups, and Founder decisions.
   Never run destructive cleanup/reset commands or blanket-stage changes.
6. Report only checks actually run. Keep narrow-test results distinct from
   full-system verification and production readiness.
7. Before ending a work session, update the handoff with confirmed progress,
   test evidence, unresolved risks, files to preserve, and the next action.

When working from ui/command-center, run npm run continuity:bootstrap to print
the canonical records and Git state. The script is read-only by default; use its
optional -Fetch switch only when refreshing remote-tracking data is intended.

These instructions guide compatible coding agents. They do not guarantee that
every ChatGPT conversation automatically reads this repository; a session must
load these files or invoke the bootstrap.
