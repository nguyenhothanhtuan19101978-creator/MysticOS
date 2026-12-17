# Stage 17.8.25.271 — Stage 201 canonical handoff source recovery and CG/CGI semantic-layer reconciliation cross-audit

## 1. Source identity and audit boundary

- Repository: nguyenhothanhtuan19101978-creator/MysticOS
- Target branch: main
- Primary subject: ui/command-center/docs/continuity/STAGE_17.8.25.201_CANONICAL_SOURCE_RECOVERY_AND_SEMANTIC_LAYER_RECONCILIATION.md
- Stage 201 blob SHA fetched from main: 0cbd39100049b0360488e9e00c66402095707355
- Stage 201 length: 13,204 characters.
- Canonical handoff: ui/command-center/docs/continuity/MYSTICOS_HANDOFF.md
- Pinned handoff blob: be2e4bafb79ec7c005d4344e785cec6adf81c536
- Stage 201 records pinned tree commit: 8f198f513b5ebc0244c7852def22901d6fac9bbf.
- Stage 201's exact source locators were checked directly against the pinned handoff blob. Its standalone Stage 201 document is not itself a section in that handoff; no handoff offset is claimed for the Stage 201 document.
- The complete Stage 201 document was reviewed: source recovery, three source-section locators, CG and CGI semantic definitions, Stage 175 portfolio usage, both MX-199 dispositions, canonical crosswalk rule, residual limitations, 16 synthetic scenarios SCG-1097–SCG-1112, invariants and next action.
- Stage 202 follow-up document was fetched from main: ui/command-center/docs/continuity/STAGE_17.8.25.202_STAGE_132_TYPED_PROOF_LINK_CROSSWALK_AUDIT.md; blob SHA cb327669f8833131272406b939964571b289b13f; length 16,597 characters.
- Stage 203 and Stage 204 adjacent audit records were also located and fetched from main: Stage 203 blob 6c0f01c4c4135c2d6ca70e7972be3ab0a0f10a5c; Stage 204 blob 3912b70967845bb8436f228f648ff24a94b7cc50.
- No operational register, source system, provider, service, account, host, evidence store, person, organization or authority instrument was accessed. No evidence collection, test, gate action, request, implementation or operational mapping validation occurred.

## 2. Pinned handoff source-location verification

The Stage 201 locators were compared with the exact pinned handoff content. The source sections are embedded in one handoff blob; they are not separate Git blob objects.

| Section | Start offset recorded by source | Next-stage boundary recorded by source | Verified section length / boundary treatment |
|---|---:|---:|---|
| Stage 130 — Hold-scope and copy-inventory completeness model audit | 949,297 | 980,442 | 31,145 characters to the recorded boundary. |
| Stage 131 — Copy-graph schema integrity and temporal consistency audit | 980,443 | 1,009,595 | 29,152 characters to the recorded boundary. |
| Stage 175 — Cross-plane governance portfolio reconciliation and enterprise assurance backlog prioritization | 2,164,176 | 2,184,475 | 20,299 characters to the recorded boundary. |

The boundary convention is consistent with the following section starting immediately after the delimiter newline: Stage 131 starts at 980,443; Stage 132 starts at 1,009,596; the Stage 175 section ends at the boundary immediately before the next stage. These offsets are reproducible character locators into blob be2e4bafb79ec7c005d4344e785cec6adf81c536, not individual file SHAs.

Stage 201's next action points to Stage 132 and adjacent traceability sections. The Stage 132 locator was checked against the same handoff:

| Section | Start offset | Next-stage boundary | Length |
|---|---:|---:|---:|
| Stage 132 — Copy-graph assurance-evidence traceability and proof closure audit | 1,009,596 | 1,039,301 | 29,705 characters. |
| Stage 133 — Copy-graph claim boundaries and exception governance | 1,039,302 | 1,064,139 | 24,837 characters to the next-stage boundary. |
| Stage 134 — Copy-graph assurance reporting and decision-record integrity | 1,064,140 | 1,088,989 | 24,849 characters to the next-stage boundary. |

The Stage 132 locator is independently corroborated by Stage 202's own source pin: start 1,009,596; next-stage boundary 1,039,301; Stage 175 start 2,164,176. The Stage 133 and Stage 134 starts match the next headings immediately following the preceding boundary. No source text was rewritten to obtain these offsets.

Stage 201 records that its recursive tree retrieval returned 15,155 entries with truncated=false and no standalone Stage 130/131/175 paths in that pinned tree snapshot. Stage 271 did not independently rerun that recursive tree enumeration because no GitHub tree-read action is exposed in the available connector surface. The existence and content of the embedded sections were directly verified from the pinned handoff blob; the tree count and no-standalone-path conclusion remain facts recorded by Stage 201 for its pinned commit, not a newly repeated tree test.

## 3. Cross-audit of Stage 201's source-recovery claims

| Stage 201 claim | Cross-audit result | Limit |
|---|---|---|
| The canonical source available in its pinned tree snapshot was MYSTICOS_HANDOFF.md. | Consistent with the exact pinned handoff blob and the embedded Stage 130/131/175 sections. | No historical existence, deletion, move or rename conclusion about standalone files. |
| The candidate standalone documents for Stages 130/131/175 were not found in that tree snapshot. | Retained as Stage 201's pinned-tree observation; Stage 271 does not claim a new full-tree enumeration. | A current tree snapshot cannot prove that no standalone file existed in any earlier commit. |
| Exact Stage 130, 131 and 175 sections could be recovered from the handoff. | PASS. All three headings and source-section boundaries are present at the recorded locators. | Embedded sections have no independent blob SHA separate from the handoff blob. |
| Stage 130 defines CG-01–CG-07 as non-substitutable copy-completeness bundles. | PASS against the recovered Stage 130 section and the detailed Stage 132 re-statement. | Definition recovery is not evidence that any real copy inventory or bundle has passed. |
| Stage 131 defines CGI-01–CGI-38 as proposed copy-graph model invariants. | PASS against the recovered Stage 131 section. | Stage 131 expressly does not claim implemented constraints; implementation remains NOT VERIFIED / NOT ASSESSED. |
| Stage 175 uses the same identifiers as portfolio indexing/organizing dimensions. | PASS against the exact Stage 175 cross-reference envelope. | Portfolio indexing is not a leaf-level typed edge, control implementation or verified coverage. |
| The recovered source text does not establish a substantive CG/CGI semantic conflict. | PASS as a documentary interpretation: the technical/model meanings and portfolio-index role can coexist when kept as separate semantic layers. | No formal authority decision or operational mapping acceptance is created. |
| No historical standalone-file or supersession claim is made. | PASS; Stage 201 expressly limits its historical conclusion. | Any claim about earlier commit history remains outside this audit. |

## 4. Canonical CG and CGI definitions

### 4.1 Stage 130 — seven non-substitutable CG bundles

The recovered Stage 130 source defines the following distinct copy-completeness proof/acceptance bundles:

| Identifier | Canonical Stage 130 meaning |
|---|---|
| CG-01 | Identity and lineage |
| CG-02 | Destination universe |
| CG-03 | Hold mapping |
| CG-04 | Event freshness |
| CG-05 | Backup/restore reconciliation |
| CG-06 | Per-copy disposition proof |
| CG-07 | Global completeness and independent oversight |

Stage 130 expressly treats the bundles as non-substitutable. A pass in one cannot replace another. Stage 132 further states that applicable bundles are conjunctive and cannot be substituted through averaging, score, majority vote or compensating evidence.

### 4.2 Stage 131 — proposed CGI model invariants

The recovered Stage 131 source defines CGI-01–CGI-38 as proposed copy-graph schema-integrity and temporal-consistency model invariants. Its scope includes typed node/edge identity, referential closure, identity/equivalence separation, replay idempotency, aliases, append-only history, graph-view topology, temporal provenance, bitemporal hold evaluation, source-scoped watermarks, late events, restore branches, tombstones and schema migration.

The decisive source qualifier is that these are model invariants, not implemented database constraints. Implementation-level conformance remains NOT VERIFIED / NOT ASSESSED. Neither the Stage 201 semantic reconciliation nor a Stage 175 index entry changes that state.

### 4.3 Stage 175 — portfolio-level index and organizing role

The recovered Stage 175 cross-reference envelope:
- retains CGI-01–CGI-38 as a cross-cutting control-family index, linking referenced objectives to originating stages, related CG groupings, relevant gates, evidence prerequisites and synthetic scenarios where those links are explicitly documented;
- retains CG-01–CG-07 as portfolio-level organizing dimensions, cross-referenced to CGI, gates, stage outputs and unresolved questions;
- states that index presence is not implementation, operating effectiveness or independent verification; and
- retains CG as SPECIFIED/MAPPED only.

Stage 175 does not state that the Stage 130/131 technical definitions are renamed, replaced or superseded. Its portfolio function can therefore coexist with the technical/model definitions.

## 5. MX-199-01 and MX-199-02 disposition

| Exception | Earlier Stage 198/199 interpretation | Stage 201 source-backed outcome | Stage 271 conclusion |
|---|---|---|---|
| MX-199-01 — CG-01–CG-07 | Reported mismatch between copy-completeness bundles and generic governance-control groupings. | SEMANTIC CONFLICT NOT ESTABLISHED; Stage 175's portfolio organizing role is a separate layer over Stage 130's bundle meaning. | PASS at documentary semantic layer. Preserve Stage 130 non-substitutable bundle meaning. No individual CG-to-objective edge is accepted. |
| MX-199-02 — CGI-01–CGI-38 | Reported mismatch between copy-graph invariants and generic cross-cutting control-family index. | SEMANTIC CONFLICT NOT ESTABLISHED; Stage 175's index role is a separate layer over Stage 131's proposed model-invariant meaning. | PASS at documentary semantic layer. Preserve Stage 131 proposed invariant meaning. No implementation, leaf mapping or effectiveness is inferred. |

Stage 201's conclusion is not a formal authority decision, an operational mapping acceptance or a control-effectiveness opinion. Stage 198, Stage 199 and Stage 200 remain intact as historical source documents recording earlier interpretations and retrieval status. Stage 201 adds source recovery and the reconciled interpretation; it does not rewrite or backdate the earlier records.

No actual namespace registry, operational copy graph, destination inventory, evidence package, gate record, provider disclosure, hold, backup, restore, disposition or authority instrument was inspected.

## 6. Verification of Stage 201's Stage 132 follow-up

Stage 201's explicit next action was to inspect Stage 132 and adjacent traceability material to determine whether Stage 175 already contains typed links from CGI/CG to evidence and gate envelopes. Stage 202 exists on main and is the source-backed follow-up document:

- Path: ui/command-center/docs/continuity/STAGE_17.8.25.202_STAGE_132_TYPED_PROOF_LINK_CROSSWALK_AUDIT.md
- Blob SHA: cb327669f8833131272406b939964571b289b13f
- Length: 16,597 characters.
- Stage 202 pins the same handoff blob and records Stage 132 start offset 1,009,596, next-stage boundary 1,039,301, and Stage 175 start 2,164,176.

Stage 202 directly extracts the seven grouped CGI proof dependencies and the separate cross-gate/package table from Stage 132. The mappings are explicit at the grouped proof-row or dependency-table level:

| CGI proof group | Minimum evidence classes | CG bundle dependencies | G0 dependencies | EP dependencies | CB dependencies | Future AT dependencies |
|---|---|---|---|---|---|---|
| CGI-01–06 — typed identity, endpoint integrity, event identity, replay, immutability | ES + EP + EG | CG-01, CG-04, CG-07 | G0-07 | EP-05, EP-08 | CB-02, CB-04, CB-07 | AT-02, AT-08 |
| CGI-07–12 — distinct copies, aliases, graph views, lineage topology, custody reachability | ES + EG + ET | CG-01, CG-02, CG-04, CG-07 | G0-07, G0-08, G0-14 | EP-02, EP-05, EP-08 | CB-02, CB-04, CB-05 | No AT dependency explicitly listed in this row |
| CGI-13–18 — temporal provenance, bitemporal hold evaluation | EA + ES + ET + EG + EH | CG-03, CG-04, CG-07 | G0-05, G0-07, G0-08, G0-10 | EP-08, EP-09 | CB-01, CB-03, CB-04, CB-05, CB-07 | AT-07, AT-09 |
| CGI-19–23 — watermark vectors, late events, event barriers, conflict handling | ES + ET + EG + EI | CG-02, CG-04, CG-07 | G0-07, G0-08, G0-10, G0-14 | EP-08, EP-09 | CB-02, CB-03, CB-04, CB-05, CB-07 | AT-07, AT-09 |
| CGI-24–29 — consistent backup, restore branches, replay | EA + ES + EP + ER + ET + EH + EI | CG-03, CG-04, CG-05, CG-07 | G0-05, G0-07, G0-08, G0-10, G0-11 | EP-03, EP-04, EP-08, EP-09 | CB-01, CB-02, CB-03, CB-05, CB-06, CB-07 | AT-04, AT-05, AT-09 |
| CGI-30–33 — tombstones, no resurrection, retention, references | EA + ES + EM + EG + EI | CG-01, CG-06, CG-07 | G0-05, G0-07, G0-08, G0-10, G0-11 | EP-03, EP-08, EP-09 | CB-01, CB-02, CB-05, CB-06, CB-07 | AT-06, AT-07, AT-10 |
| CGI-34–38 — versioned interpretation and migration | ES + EP + EM + EG + EI | CG-01, CG-04, CG-05, CG-07 | G0-07, G0-08, G0-11 | EP-05, EP-08 | CB-02, CB-04, CB-05, CB-06, CB-07 | AT-02, AT-04, AT-08 |

These seven ranges remain grouped proof-dependency rows. They are not 38 invariant-specific mapping records. The crosswalk gives evidence classes, bundle dependencies, gate/prerequisite identifiers, control-boundary references and future test dependencies where listed. It does not populate every field of Stage 198's ten-field typed mapping-acceptance record for each possible source-target pair; it is a source-explicit proof-obligation crosswalk, not a complete operational mapping acceptance register.

### 6.1 Separate cross-gate and package links

Stage 132 also contains a separate dependency table that explicitly links:
- G0-05 with CB-01;
- G0-07 with CB-02/CB-04;
- G0-08 with CB-05;
- G0-10 with CB-06;
- G0-11 with CB-06;
- G0-14 with CG-02/CG-05;
- EP-03/04/05/08/09 as identity/ACL, secret-custody, artifact-provenance, evidence-store/audit and authority/evidence-review packages;
- CB-02/03/04/05/06/07 as evidence-inventory, chronology, scope-closure, independent-review, recovery-continuity and gate-specific-binding boundaries;
- AT-02/04/05/06/07/08/09/10 as future synthetic integrity/recovery/challenge/audit/migration/hold/disposition test coverage; and
- RQ-10/11/12/18 as future request templates for audit/checkpoint, retention/hold/contract, copy/backup/restore/disposition and incident/preservation records.

The RQ relationships are explicit only at this separate cross-gate/package table level. They are not per-CGI-row edges. RQ-01–RQ-18 remain NOT ISSUED. AT dependencies remain future specifications; AT-01–AT-10 remain NOT_RUN / BLOCKED_NOT_AUTHORIZED.

### 6.2 Nine evidence-class labels versus the “eight” summary

Stage 132's evidence taxonomy names nine classes:
- EA — Authority and mandate;
- ES — Origin/source event;
- EP — Provenance and custody;
- EG — Graph/scope;
- ET — Time/freshness;
- EH — Hold/obligation;
- ER — Backup/restore;
- EM — Migration/tombstone; and
- EI — Independent corroboration/review.

Its disposition summary says “eight evidence classes”. This is a source-internal count discrepancy. Stage 202 preserves all nine named classes and records the discrepancy instead of deleting EI or silently editing Stage 132. Stage 271 verifies that the discrepancy is present in Stage 132 and that Stage 202's treatment is faithful.

A separate type collision must also be prevented: the Stage 132 evidence class “EP — Provenance and custody” is not the same object type as the EP-01–EP-09 evidence-prerequisite identifier family. Stage 202's SCG-1114 explicitly requires their separation. Identical short labels do not create namespace equivalence.

### 6.3 SCG proof-link expectations

Stage 132 groups SCG-01–SCG-20 into synthetic evidence/oracle expectations and fail-closed outcomes. Stage 202 reproduces those groupings as test-design requirements only. It does not run them or turn them into execution evidence. Stage 202 adds SCG-1113–SCG-1128 as synthetic scenarios; all remain synthetic-only.

### 6.4 Adjacent traceability continuation

The Stage 132 section itself directs the next source-stage audit to Stage 133. Stage 203 exists on main and compares Stage 133's claim-boundary/exception model to Stage 132, preserving grouped mappings and recording unconfirmed deltas rather than inventing links. Its record expressly notes G0-06, AT-03, AT-01 and conditional EP-01/02/06/07 as traceability deltas not confirmed by Stage 132.

Stage 204 then audits Stage 134's report/decision envelope against Stages 132/133. These adjacent documents support the continuity of the documentary audit sequence; they do not convert any proof dependency into an operationally accepted mapping or completed gate.

## 7. Stage 201 synthetic scenario cross-audit — SCG-1097–SCG-1112

| ID | Cross-audit finding |
|---|---|
| SCG-1097 | Preserve a technical identifier definition while recording a portfolio use as a distinct typed layer. Stage 175's index/organizing role is compatible when it does not redefine Stage 130/131 semantics. |
| SCG-1098 | Reject supersession inference from a portfolio label alone. No explicit supersession decision is found or asserted. |
| SCG-1099 | Preserve CG-03 and CG-05 as non-substitutable bundles even where both relate to lifecycle assurance. |
| SCG-1100 | Preserve identity/equivalence separation; equal digest does not merge distinct copy identities or custody obligations. |
| SCG-1101 | Keep portfolio index presence separate from implementation/evidence/verification. |
| SCG-1102 | Use the pinned handoff blob and exact section locators where stage text is embedded rather than inventing standalone file paths. |
| SCG-1103 | A guessed-path 404 does not override a complete section recovered from the canonical handoff. |
| SCG-1104 | Limit the no-standalone-path finding to the pinned current tree snapshot; no historical existence/deletion claim. |
| SCG-1105 | Do not rewrite Stage 131 invariants because Stage 175 indexes CGI. |
| SCG-1106 | Do not collapse CG bundle obligations into a generic governance objective; use a distinct portfolio reference layer. |
| SCG-1107 | Matching identifiers without an explicit relation do not establish a mapping edge. |
| SCG-1108 | Keep CGI model invariants distinct from implemented database constraints; implementation remains NOT VERIFIED / NOT ASSESSED. |
| SCG-1109 | A cross-reference index cannot close G0 or EP prerequisites. |
| SCG-1110 | A documentary semantic-layer reconciliation is not competent-authority approval. |
| SCG-1111 | Preserve Stages 198–200 and append source-backed reconciliation; do not delete historical uncertainty. |
| SCG-1112 | Source-section recovery does not establish implementation evidence or operational graph completeness. |

All 16 scenarios remain synthetic-only. They are not actual repository events, missing-file incidents, implementation tests, provider observations, approvals or operational mapping records.

## 8. Cross-stage consistency and residual gaps

1. Stage 198's safe no-coercion rule remains valid. The source recovery refines the interpretation of the Stage 175 labels as an index/organizing layer; it does not authorize generic redefinition or destructive renumbering.
2. Stage 199's historical REFERENCED_NOT_INSPECTED and SOURCE_UNAVAILABLE labels remain accurate for its original two-document review. Stage 201 adds later source recovery without rewriting Stage 199.
3. Stage 200's OPEN / SOURCE_UNAVAILABLE statuses remain accurate for its candidate-path/search checkpoint. Stage 201 does not retroactively change Stage 200 or prove that standalone files never existed.
4. Stage 201's own next action has a concrete follow-up in Stage 202. The source-backed grouped CGI/evidence/gate crosswalk is present at exactly the group granularity described above.
5. Stage 202's crosswalk does not fully populate all ten Stage 198 mapping-acceptance fields for every possible edge. It is sufficient to evidence that Stage 132 contains explicit grouped proof links; it is not an operational mapping register or an acceptance decision.
6. Stage 202's separate cross-gate table names RQ-10/11/12/18, but those links must not be expanded into CGI-row relationships. No unsourced RQ-to-CGI edge is inferred.
7. The Stage 132 evidence-class count discrepancy remains logged: nine labels are defined, while the summary says eight. No class is discarded.
8. Stage 132's “EP — Provenance and custody” evidence class remains distinct from EP-01–EP-09 prerequisite identifiers.
9. No group-level mapping is expanded into individual CGI leaf edges. The Stage 132/202 table preserves seven proof groups, not a 38-row one-to-one mapping.
10. No operational inventory or implementation state is inferred from a source locator, index entry, crosswalk, digest or synthetic scenario.

## 9. Authorization, evidence and operational invariants

- G0-01–G0-14 remain OPEN; G0-05 remains the constituting-authority hard blocker pending independently authenticated pre-existing constituting authority.
- G1 remains UNEVALUATED.
- EP-01–EP-09 remain OPEN.
- CB-01–CB-07 remain SPECIFIED/MAPPED only, not independently verified.
- RQ-01–RQ-18 remain NOT ISSUED.
- AT-01–AT-10 remain NOT_RUN / BLOCKED_NOT_AUTHORIZED.
- D16 remains NOT GRANTED.
- Installer-design entry remains BLOCKED.
- Implementation/install remains NOT AUTHORIZED.
- Production activation remains BLOCKED.
- No evidence was collected or accepted; no test was run; no gate was closed; no request was issued.
- No actual copy graph, source, destination, provider/subprocessor inventory, hold, backup, restore, disposition, schema/store, operational register or evidence package was inspected.
- No reviewer, authority holder, namespace owner, mapping steward, provider or role holder was appointed.
- No identifier, source stage, scenario, prior audit or historical status was rewritten, merged, renumbered, retired or deleted.
- SCG-1097–SCG-1112 and the downstream SCG-1113–SCG-1128 remain synthetic-only.

## 10. Completion statement and next-stage directive

**STAGE 17.8.25.271 — STAGE 201 CANONICAL HANDOFF SOURCE RECOVERY AND CG/CGI SEMANTIC-LAYER RECONCILIATION CROSS-AUDIT COMPLETE AS DOCUMENTATION ONLY. STAGE 201 SOURCE BLOB 0cbd39100049b0360488e9e00c66402095707355 AND PINNED HANDOFF BLOB be2e4bafb79ec7c005d4344e785cec6adf81c536 VERIFIED. STAGE 130, 131 AND 175 SECTION LOCATORS RECONCILED; STAGE 132 LOCATOR CONFIRMED AGAINST THE SAME HANDOFF AND STAGE 202. CG-01–CG-07 RETAIN NON-SUBSTITUTABLE STAGE 130 COPY-COMPLETENESS MEANING; CGI-01–CGI-38 RETAIN STAGE 131 PROPOSED MODEL-INVARIANT MEANING; STAGE 175 PORTFOLIO INDEX/ORGANIZING ROLE IS A DISTINCT LAYER. MX-199-01/02: SEMANTIC CONFLICT NOT ESTABLISHED BY THE RECOVERED TEXT; NO FORMAL AUTHORITY DECISION OR OPERATIONAL MAPPING ACCEPTANCE. STAGE 201'S FOLLOW-UP IS DOCUMENTED IN STAGE 202 AS SEVEN GROUPED CGI PROOF-DEPENDENCY ROWS PLUS A SEPARATE CROSS-GATE/PACKAGE TABLE. GROUP-LEVEL LINKS NOT EXPANDED INTO CGI LEAF EDGES. NINE EVIDENCE-CLASS LABELS PRESERVED; SOURCE SUMMARY COUNT OF EIGHT LOGGED AS A DOCUMENTATION DISCREPANCY. RQ RELATIONSHIPS RETAINED ONLY AT THE EXPLICIT CROSS-GATE TABLE LEVEL; NO UNSOURCED RQ-TO-CGI EDGES. G0-01–G0-14 OPEN; G0-05 HARD BLOCKER; G1 UNEVALUATED; EP-01–EP-09 OPEN; CB-01–CB-07 SPECIFIED/MAPPED ONLY; RQ-01–RQ-18 NOT ISSUED; AT-01–AT-10 NOT_RUN / BLOCKED_NOT_AUTHORIZED; D16 NOT GRANTED. INSTALLER-DESIGN ENTRY: BLOCKED. IMPLEMENTATION/INSTALL: NOT AUTHORIZED. PRODUCTION ACTIVATION: BLOCKED.**

**NEXT: STAGE 272 — STAGE 202 STAGE 132 TYPED PROOF-LINK EXTRACTION AND PORTFOLIO CROSSWALK AUDIT CROSS-AUDIT; SCG-1113–SCG-1128.** Independently compare the seven grouped CGI proof rows, the separate cross-gate/package table, nine evidence-class labels, SCG proof-link groups and the source-internal eight-versus-nine count discrepancy. Preserve group-level granularity, keep evidence class EP distinct from prerequisite EP-01–EP-09, and do not infer implementation, gate passage, request issuance, test execution or leaf-level mapping edges.
