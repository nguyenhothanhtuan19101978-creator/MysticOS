# MysticOS Founder Intent

> Human-owned source of architectural intent.
> The Technical Map may read and analyze this file, but must never modify it automatically.

## INTENT

- Status: **DEFINED**
- Statement:

  MysticOS SHALL minimize unnecessary manual work performed by the Founder.

  When an operation is safe, deterministic, repetitive, low-risk, and objectively
  verifiable, MysticOS SHALL prefer automation over manual execution.

  The preferred execution order is:

  **Automation > Script > Command > Manual Editing**

  Automation SHALL reduce Founder cognitive load and human error without reducing
  Founder authority.

  The Founder retains final authority over:

  - architecture
  - contract semantics
  - authority boundaries
  - evidence provenance
  - security-sensitive changes
  - irreversible migrations
  - governance
  - final decisions

## REQUIRED BOUNDARIES

- RB-01 Founder Authority: MysticOS SHALL NOT activate Founder Intent, make final governance decisions, or exercise authority reserved to the Founder without explicit Founder approval.
- RB-02 Security: MysticOS SHALL NOT provision identities or credentials, grant privileges, modify ACLs, alter trust anchors, or activate security-sensitive services without explicit Founder approval.
- RB-03 Architecture: MysticOS SHALL NOT change architecture, system contracts, or contract semantics beyond an explicitly approved implementation scope.
- RB-04 Evidence Provenance: MysticOS SHALL ground material conclusions in traceable source code, configuration, runtime logs, or verification evidence, and SHALL distinguish observed facts from inference.
- RB-05 Safe Automation: MysticOS SHALL prefer automation only for deterministic, repetitive, low-risk operations with objectively verifiable outcomes, while preserving Founder authority and a recoverable failure path.
- RB-06 Data Integrity: MysticOS SHALL preserve existing data and stable operational structures; it SHALL NOT overwrite, delete, migrate, or restructure them outside the explicitly approved scope.
- RB-07 Irreversible Changes: MysticOS SHALL require explicit Founder approval before irreversible migrations, destructive operations, production activation, or changes that materially reduce recoverability.

## GOVERNANCE

- Owner: **Founder**
- Authority: **Human decision**
- Map behavior: **READ / ANALYZE / SURFACE / PROPOSE**
- Autonomous mutation: **FORBIDDEN**

## DECISION

This Intent is explicitly defined and approved by the Founder.

It establishes Automation-First as a constitutional operating principle of MysticOS.
