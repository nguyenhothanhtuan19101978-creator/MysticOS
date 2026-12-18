# Stage 17.8.25.356 — G0-05 evidence dependency graph and independence failure analysis

## 1. Purpose and boundary

This documentation-only checkpoint turns Stage 355's five independence dimensions into a typed dependency-graph model and a failure-propagation method. Its purpose is to prevent circular trust, derivative evidence being counted as independent corroboration, and a shared control-plane failure being hidden by a count of nominally separate sources.

This stage does not identify or assert the existence of any source, issuer, custodian, verifier, decision-maker, trust root, instrument or external record. It does not contact an external party, acquire evidence, perform a legal interpretation, authorize a decision, close a gate or grant D16. Graphs and cases below are abstract control models, not representations of MysticOS's actual people, systems or organizations.

## 2. Source pins and continuity

| Source | Identity |
|---|---|
| Repository | nguyenhothanhtuan19101978-creator/MysticOS |
| Branch | main |
| Canonical handoff | ui/command-center/docs/continuity/MYSTICOS_HANDOFF.md |
| Canonical handoff blob SHA | 933a53e005cf8879909f6d7c5a2182581c3c5cdd |
| Stage 354 blob SHA | ffbe8c8c505cc8ebeb4ba52ce4aff647297ee0fd |
| Stage 355 blob SHA | 90297ca8fe26558e8c907efb4df45372606903c7 |

Stage 354 defines instrument-level intake and validation. Stage 355 defines source-channel qualification, D-01 source independence, D-02 custody independence, D-03 verification independence, D-04 decision independence and D-05 common-mode independence, plus Q-01–Q-16. Stage 356 defines how dependencies between those elements are represented and how a failure propagates. It does not replace either prior matrix.

## 3. Graph model

Represent an eventual evidence case as a directed, typed, time-bounded multigraph:

**G = (V, E, P, T)**

- **V** is the set of identified nodes.
- **E** is the set of typed directed relationships between nodes.
- **P** is the set of propositions being tested.
- **T** is the relevant time interval and event-time basis.

A graph is valid only when every node and edge has a stable identifier, source/evidence reference, scope, temporal bounds, confidence/result state and provenance. Unknown relationships must be represented as UNKNOWN; they must not be silently omitted and then treated as absent.

### 3.1 Node classes

| Node type | Meaning | Minimum attributes |
|---|---|---|
| SRC | Record source / record-maker | source ID, remit, competence basis, record identity, authority basis |
| ISS | Issuer or purported issuing principal | identity, existence interval, mandate reference, scope |
| INS | Instrument or source-native record | stable ID, version, bytes/digest, origin, effective interval, status |
| SUB | Submitter / transmitting intermediary | identity, relationship to issuer/source, acquisition basis |
| CUS | Evidence custodian / storage boundary | custodian identity, control boundary, access/change authority, custody interval |
| VER | Technical verifier | identity, competence and mandate, method, inputs, conflict declaration |
| INT | Competent authority interpreter | identity, competence, pre-existing mandate, interpretation scope |
| DEC | G0-05 decision-maker | identity, decision mandate, scope, effective interval |
| CHL | Challenge reviewer / oversight function | identity, mandate, independence basis, challenge scope |
| TR | Trust root or credential authority | key/certificate/identity root, controller, validity and revocation basis |
| SYS | Shared technical or administrative system | system ID, owner/controller, privileged administrators, dependencies |
| CLK | Time source | source, synchronization, uncertainty, control and event-time scope |
| PRP | Proposition | exact claim, subject, scope, relevant time, acceptance criterion |
| EVD | Evidence object | evidence ID, source binding, digest, custody, transformation lineage |

Node classes are semantic types, not role appointments. A person or organization is not assumed to exist merely because a graph slot is defined.

### 3.2 Edge classes

| Edge type | Meaning | Direction / example |
|---|---|---|
| CREATES | Creates or issues a record | SRC → INS |
| AUTHORIZES | Grants a mandate or power | mandate source → ISS / DEC / VER |
| DELEGATES | Delegates a bounded authority | principal → delegate |
| SUBMITS | Transmits an item | SUB → EVD |
| DERIVES_FROM | Copies, exports, summarizes or transforms | EVD-2 → EVD-1 |
| CUSTODIES | Holds or controls evidence | CUS → EVD |
| STORES_ON | Stores evidence in a system | EVD → SYS |
| CONTROLS | Controls a person, system, key or process | controller → SYS / TR / role |
| AUTHENTICATES | Supports identity or integrity under a stated trust model | TR → identity / EVD |
| VERIFIES | Tests a proposition | VER → PRP / EVD |
| INTERPRETS | Provides a scoped interpretation | INT → PRP |
| DECIDES | Makes a scoped disposition | DEC → PRP |
| DEPENDS_ON | Relies on a shared service, input or trust root | node → dependency |
| SUPERSEDES / REVOKES | Changes operative status | later source → INS / mandate |
| CHALLENGES | Raises contrary evidence or objection | CHL / EVD → PRP / result |

Edge direction must be used consistently and defined in the graph record. An edge records a claimed relationship; it is not proof that the relationship is valid. Every AUTHORIZES or DELEGATES edge requires its own independently supported source and temporal/scope validation.

## 4. Graph invariants

The following invariants are mandatory for any later populated graph:

1. **No self-authorization:** an INS cannot be the sole evidence for the AUTHORIZES edge that establishes its own issuer's mandate.
2. **No role bootstrap by beneficiary:** a proposed DEC, VER, INT or office-holder cannot establish its own appointment or constituting authority.
3. **No evidence multiplication:** EVD objects linked by DERIVES_FROM from one underlying source count as one provenance lineage for the proposition they share.
4. **No signature-to-authority shortcut:** AUTHENTICATES may support identity or integrity only within its trust model; it does not imply AUTHORIZES.
5. **No custody-to-truth shortcut:** CUSTODIES and STORES_ON establish handling/storage claims, not the truth or legal effect of the stored content.
6. **No host-to-source shortcut:** a SYS hosting a document is not automatically its SRC or authoritative record-maker.
7. **No verifier self-appointment:** VER competence and mandate must be supported by an authority chain independent of the issuer claim under test.
8. **No decision inference:** DEC authority must be separately established; technical PASS results do not create it.
9. **No missing-edge optimism:** unknown issuer, delegation, custody, control or dependency edges remain UNKNOWN and block the affected claim.
10. **No temporal collapse:** issuance, acquisition, verification, interpretation and decision times are distinct; current status cannot be inferred from a historical snapshot.
11. **No common-root double count:** nominally different nodes sharing a decisive TR, SYS, administrator, source dataset or controller are not independent for claims exposed to that common root.
12. **No scope leakage:** a node's competence and an edge's authority apply only to their evidenced subject, purpose, jurisdiction/organizational boundary and time interval.

A graph violating an invariant is invalid for the affected proposition until the violation is resolved or the claim is explicitly narrowed.

## 5. Dependency and provenance lineage

Every evidence item must have a lineage that reaches a source object or an explicitly declared unresolved origin. The graph must distinguish:

- **Origin lineage:** who created or officially maintains the record.
- **Transmission lineage:** who supplied or forwarded it.
- **Transformation lineage:** which copies, exports, translations, redactions, normalizations or summaries derive from it.
- **Custody lineage:** who held or controlled each copy and when.
- **Trust lineage:** which keys, identity systems, administrators and services support attribution or integrity.
- **Authority lineage:** which pre-existing instruments support issuer, verifier, interpreter and decision mandates.
- **Decision lineage:** which qualified reviewer and authorized decision-maker accepted or rejected the bounded proposition.

A hash comparison can bind two byte sequences; it cannot fill a missing origin, authority or custody edge. A digital signature can support attribution to a key under a specified trust model; it cannot independently prove that the key holder had the mandate claimed. A public URL, separate domain or separate organization label does not establish a distinct origin lineage.

Where two evidence paths converge on the same upstream record, assertion, administrator, trust root or control plane, mark the convergence explicitly. If that common dependency is decisive to the proposition, the paths are not independent corroboration.

## 6. Failure propagation model

For each proposition PRP, compute no numeric score. Apply deterministic blocker propagation:

| Condition | Result for affected proposition |
|---|---|
| Mandatory node identity or mandate is FAIL | FAIL |
| Mandatory node/edge is absent or unauthenticated | UNVERIFIED |
| Material source, custody or authority evidence conflicts | INDETERMINATE |
| Mandatory dependency has unknown control or provenance | INDETERMINATE |
| Decisive shared dependency defeats claimed independence | Independence FAIL or INDETERMINATE, according to evidence |
| Required status/revocation interval is stale or unknown | Temporal validity INDETERMINATE |
| Evidence lineage is derivative but presented as independent | Independence claim FAIL |
| Required role is self-appointed or circularly authorized | AUTHORITY CHAIN FAIL |
| A challenge is material and unresolved | INDETERMINATE |
| Non-mandatory detail is genuinely not applicable with competent rationale | NOT_APPLICABLE for that bounded row only |

Propagation rules:

1. A failed mandatory ancestor propagates to every downstream proposition that relies on it.
2. An unknown mandatory ancestor propagates as UNVERIFIED or INDETERMINATE; it never becomes PASS because downstream nodes are internally consistent.
3. A failure isolated to one proposition must not be generalized to unrelated propositions without a dependency path.
4. If the graph cannot determine whether a dependency is material, conservatively mark the affected independence claim INDETERMINATE.
5. No majority vote, node count, signature count, source count or average score can override a failed mandatory edge.
6. A correction creates a new versioned graph and evidence record; it must not erase the prior failed graph or its decision history.

## 7. Failure patterns and minimum diagnosis

| Pattern | Graph symptom | Consequence |
|---|---|---|
| Circular issuer mandate | INS → AUTHORIZES → ISS mandate chain loops back to the same INS or beneficiary | Constituting-authority claim FAIL |
| Self-appointed verifier | ISS or proposed role-holder controls VER appointment and supplies the only mandate evidence | D-03 UNVERIFIED / authority chain FAIL |
| Derivative corroboration | Multiple EVD nodes all DERIVES_FROM one source record or submitter assertion | Count as one lineage; independent corroboration not established |
| Shared administrator | SRC, CUS and VER use distinct accounts but one privileged SYS administrator controls all | D-05 INDETERMINATE or FAIL if decisive |
| Shared identity root | Separate signers rely on one unverified TR / identity provider | Attribution independence not established |
| Custody substitution | Delivered bytes have no reliable binding to source-native INS | Provenance/custody UNVERIFIED |
| Selective record set | Evidence omits referenced annexes, amendments or status events | Completeness/current status INDETERMINATE |
| Stale status | Verification predates a material revocation/supersession window or status source is unavailable | Current validity INDETERMINATE |
| Authority/competence conflation | Technical source or custodian is treated as competent legal/organizational interpreter | Interpretation not established |
| Decision capture | DEC shares decisive control or conflict with issuer/submitter and no independent review exists | D-04 independence not established |
| Clock common mode | Issuance, custody and verification timestamps rely on one uncontrolled CLK | Temporal ordering not independently established |
| Recovery-path common mode | Backups, logs and originals are all administered through one control plane | Preservation/custody independence not established |

## 8. Minimal graph review workpaper

A future, properly authorized assessment must preserve at least:

| Field | Required content |
|---|---|
| Graph ID/version | Stable ID, version, creation time and supersession pointer |
| Proposition ID | Exact proposition, scope, subject and relevant time |
| Node register | Typed node IDs, identities, mandates, source references and result states |
| Edge register | Typed edge IDs, endpoints, evidence, temporal bounds and validation state |
| Evidence lineage | Origin, derivative transformations, custody and acquisition references |
| Trust/dependency register | Keys, identity roots, administrators, systems, clocks and shared controllers |
| Independence matrix | D-01–D-05 results with evidence and limitations |
| Failure analysis | Failed/unknown mandatory ancestors, affected propositions and propagation rationale |
| Challenge register | Contrary evidence, challenge source, disposition and unresolved items |
| Decision record | Competent interpreter and decision-maker mandates, bounded conclusion and dissent |
| Reproducibility | Method, tool/version, inputs and instructions for independent re-performance |

A graph visualization alone is insufficient. The typed node/edge register and supporting evidence references are authoritative; a diagram is only a view of that record.

## 9. Abstract synthetic cases — not actual MysticOS topology

| Case | Abstract setup | Correct disposition |
|---|---|---|
| G-01 | Issuer's only mandate document is the instrument being validated | Circular AUTHORIZES edge; constituting-authority claim FAIL |
| G-02 | Three PDFs are supplied by three intermediaries, all copied from one unsigned source file | One derivative lineage; no independent corroboration |
| G-03 | Source, custodian and verifier have separate names but one administrator controls their accounts and logs | Common-mode dependency; D-05 INDETERMINATE unless independently bounded |
| G-04 | A trusted signature validates the bytes, but no independent evidence establishes the signer's mandate | Integrity/attribution may be supported; authority remains UNVERIFIED |
| G-05 | An archive proves an older version existed, but no current amendment/revocation status is available | Historical existence may be supported; current validity INDETERMINATE |
| G-06 | A technically independent verifier reports PASS but has no established appointment or competence for the reserved decision | Technical finding is bounded; decision authority is not established |
| G-07 | Two independent record custodians each maintain separate copies originating from the same issuer-supplied assertion | Custody paths may differ; source assertion is not independently corroborated |
| G-08 | A challenge identifies a missing schedule incorporated by reference | Completeness and affected authority scope remain INDETERMINATE |

These cases are synthetic control tests only. They allocate no fixture range, do not modify SCG identifiers and do not report execution results.

## 10. Current graph status

No actual graph can be populated because no candidate instrument, source channel, issuer, mandate, custodian, verifier, interpreter or decision-maker has been identified and authenticated. The model below therefore records absence of actual graph evidence rather than inventing nodes.

| Item | Current status |
|---|---|
| Actual G0-05 evidence graph | NOT_CREATED — NO AUTHENTICATED INPUTS |
| Node register | NOT_POPULATED |
| Edge register | NOT_POPULATED |
| Provenance / transformation lineage | NOT_ESTABLISHED |
| Authority / delegation lineage | NOT_ESTABLISHED |
| Trust-root / common-mode map | NOT_ASSESSED |
| D-01 source independence | NOT_ASSESSED |
| D-02 custody independence | NOT_ASSESSED |
| D-03 verification independence | NOT_ASSESSED |
| D-04 decision independence | NOT_ASSESSED |
| D-05 common-mode independence | NOT_ASSESSED |
| Stage 355 Q-01–Q-16 | NOT_ASSESSED |
| Stage 354 I-01–I-07 | NOT_TESTED |
| Stage 354 V-01–V-15 | NOT_TESTED |
| Candidate instrument | NOT_RECEIVED |
| G0-05 | OPEN — HARD BLOCKER |
| G0-01–G0-14 | OPEN |
| G1 | UNEVALUATED |
| EP-01–EP-09 | OPEN |
| CB-01–CB-07 | SPECIFIED/MAPPED ONLY; not independently verified |
| RQ-01–RQ-18 | NOT ISSUED |
| AT-01–AT-10 | NOT_RUN / BLOCKED_NOT_AUTHORIZED |
| MysticOS isolated-staging D16 | NOT GRANTED |
| XOSOMB local D16 | Separate namespace; unchanged |
| Installer design / implementation / production | BLOCKED / NOT AUTHORIZED |

## 11. Permissible next transition

The next meaningful transition remains receipt of a specific candidate source channel and its pre-existing authority/provenance evidence through a channel already lawfully available to the user. Qualify that channel under Stage 355 before any separately authorized Stage 354 intake. If such input is not available, retain NOT_IDENTIFIED / NOT_RECEIVED and the G0-05 blocker.

Do not populate a graph with guessed entities, treat the repository itself as an external authority, perform another broad repository cross-audit, contact a record-holder, issue a request or infer an external legal regime. No graph model can manufacture the missing constituting instrument or authority chain.

## 12. Explicit non-actions

No external source, registry, record-holder, person, organization, identity provider, provider account, archive or protected system was queried or contacted. No candidate channel or instrument was received. No actual dependency graph was populated or independently assessed. No issuer, mandate, delegation, trust root, custodian, verifier, interpreter or decision-maker was authenticated. No evidence was acquired or collected. No legal/organizational conclusion was made. No G0 gate was evaluated or closed. No D16 was granted. No test, scan, build, configuration change, staging, installation or production action occurred. No prior stage, canonical handoff, fixture assignment or XOSOMB decision was modified.

## 13. Stage 356 disposition

**STAGE 17.8.25.356 — G0-05 EVIDENCE DEPENDENCY GRAPH AND INDEPENDENCE FAILURE ANALYSIS DEFINED AS DOCUMENTATION ONLY. A TYPED, TIME-BOUNDED MULTIGRAPH MODEL, NODE/EDGE TAXONOMY, TWELVE GRAPH INVARIANTS, PROVENANCE LINEAGE REQUIREMENTS, DETERMINISTIC FAILURE-PROPAGATION RULES, COMMON-MODE FAILURE PATTERNS AND EIGHT ABSTRACT SYNTHETIC CASES ARE RECORDED. NO NUMERIC INDEPENDENCE SCORE OR SOURCE-COUNT VOTING IS PERMITTED. NO ACTUAL SOURCE, INSTRUMENT, AUTHORITY OR GRAPH INPUT WAS IDENTIFIED; NO EXTERNAL CONTACT, REQUEST, ACCESS OR ACQUISITION OCCURRED. G0-05 REMAINS OPEN — HARD BLOCKER. G0-01–G0-14 REMAIN OPEN; G1 UNEVALUATED; EP-01–EP-09 OPEN; CB-01–CB-07 SPECIFIED/MAPPED ONLY; RQ-01–RQ-18 NOT ISSUED; AT-01–AT-10 NOT_RUN / BLOCKED_NOT_AUTHORIZED; MYSTICOS D16 NOT GRANTED; XOSOMB LOCAL D16 REMAINS SEPARATE; INSTALLER DESIGN, IMPLEMENTATION AND PRODUCTION REMAIN BLOCKED / NOT AUTHORIZED.**
