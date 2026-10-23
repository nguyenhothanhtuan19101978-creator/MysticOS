# MYSTICOS ARCHITECTURE INDEX

Version:
MCK-ARCHITECTURE-TREE-001

Purpose:

This document is the architectural navigation tree of MysticOS.

Rule:

No subsystem development starts from file search.
All development starts from this architecture tree.

Development flow:

Intent
 ↓
Architecture Node
 ↓
Contract
 ↓
Implementation
 ↓
Test
 ↓
Evidence
 ↓
Tree Update


==================================================
ROOT
==================================================

MYSTICOS

Purpose:

Autonomous evidence-driven civilization operating system.


==================================================
00. CONSTITUTION
==================================================

Purpose:

Define immutable rules and governance boundaries.


Nodes:

- Founder Boundary
- Security Principles
- Evolution Rules
- Proposal Governance


State:

🟡 INDEXED


==================================================
01. COUNCIL
==================================================

Purpose:

Autonomous work orchestration.


Flow:

REAL PRODUCTION SIGNAL
        ↓
Demand Formation
        ↓
DemandCandidate
        ↓
Qualification

        ├── WAIT
        └── FORM

        ↓

CouncilWorkIntent
        ↓
CouncilWorkIntentQueue
        ↓
CouncilAutonomousActivation
        ↓
CouncilWorkLoop


--------------------------------------------------
01.01 Demand Formation
--------------------------------------------------

State:

🟡 DEVELOPING


Files:

src/core/council/work/


Known:

[x] DemandCandidate
[x] Qualification
[x] Formation Boundary


Missing:

[ ] Verified real production signal source


Rule:

A demand cannot be fabricated.


Forbidden:

- Generic event streams
- Random runtime logs
- Unverified signals


==================================================
02. BÍ CẢNH
==================================================

Purpose:

Evidence acquisition and reality collection.


Flow:

Council Request

↓

Evidence Provider

↓

Evidence Bundle

↓

Decision Context


State:

🟢 FOUNDATION EXISTS


Verified:

[x] Browser Reality Evidence
[x] Runtime Evidence
[x] File Evidence
[x] Evidence Bundle


==================================================
03. REALITY
==================================================

Purpose:

Observe actual system reality.


Flow:

Reality Inspection

↓

Observation

↓

Assessment

↓

Finding


State:

🟢 FOUNDATION EXISTS


Verified:

[x] Reality Inspection
[x] Reality Assessment


==================================================
04. INTELLIGENCE
==================================================

Purpose:

Reasoning, diagnosis and evolution.


State:

🟡 DEVELOPING


==================================================
05. RUNTIME
==================================================

Purpose:

System execution substrate.


State:

🟡 DEVELOPING


==================================================
06. SECURITY
==================================================

Purpose:

Capability and governance boundary.


State:

🟡 DEVELOPING


Rules:

Founder:

DECISION_ONLY


==================================================
07. EVOLUTION
==================================================

Purpose:

Controlled system growth.


Flow:

Proposal

↓

Review

↓

Approval

↓

Learning

↓

Migration


State:

🟡 DEVELOPING



==================================================
ARCHITECTURE WORK RULE
==================================================

BUILD ONE

TRACE ONE

VERIFY ONE

RECORD ONE


Every completed change must update:

1. Architecture tree
2. Checkpoint
3. Evidence


No orphan construction.
No blind excavation.