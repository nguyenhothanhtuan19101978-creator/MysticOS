# MysticOS Multi-Source Data Acquisition (MSDA) — Architecture Design

Date: 2026-11-29  
Status: Founder-approved architecture direction; phased implementation requires separate phase approvals  
Scope: Shared acquisition and evidence foundation for Mystic Number Lab P3–P6 and future MysticOS modules

## 1. Purpose

MSDA is the shared, source-aware acquisition pipeline for collecting, preserving, parsing, reconciling and publishing evidence-backed datasets. It is not a crawler-only feature and it is not a statistical analysis engine.

MSDA must make every published datum traceable to immutable source evidence and a versioned parser/normalization path. It must preserve disagreement and uncertainty instead of silently selecting, averaging, repairing or overwriting source values.

MSDA is a shared platform capability. Mystic Number Lab is its first consumer, not its permanent owner.

## 2. Non-goals and boundaries

MSDA does not:
- decide whether a lottery outcome is fair, random, anomalous or predictable;
- validate a CSI component, test a hypothesis or promote an HEE candidate;
- treat multiple copies of one upstream publication as independent corroboration;
- silently repair, interpolate, infer missing draws or convert missing dates into failed observations;
- bypass authentication, paywalls, rate limits, robots/access restrictions, CAPTCHAs or other access controls;
- store source credentials in code, source records, manifests, logs or client-visible configuration;
- automatically publish newly captured or parsed records as `validated`;
- activate production crawling, scheduled jobs, persistence, UI or API routes merely by approving this architecture.

Acquisition success, parser success, source authority metadata and research eligibility are separate facts.

## 3. Existing repository foundation — reuse, do not duplicate

The current Mystic Number Lab already contains:
- `LotterySourceEvidenceRecord`: source/publisher identity, declared authority class, source URL, immutable source snapshot identity, content hash, retrieval/publication/effective timestamps, media type and language.
- `LotteryEvidenceCaptureRequest`: an explicit request identifying source, publisher, URL, requester, purpose and target.
- `LotteryEvidenceCaptureManifest`: capture receipt with request/capture/snapshot IDs, requested/final URL, redirect chain, timestamp, HTTP status, media type, exact-byte length/hash, HTTP validators, worker/policy versions and mandatory `pending_review` status.
- validators and registries for source evidence, capture requests/manifests, issuers and stations, including evidence-reference hash matching and rejection of secondary evidence as the sole basis for issuer/station catalogue facts.

These contracts are useful evidence primitives, not a complete acquisition system. Their validators explicitly do not fetch bytes, prove a publisher's identity, verify a digest against stored bytes, enforce DNS/IP safety or parse lottery result payloads.

Do not redefine or weaken v1 contracts to make them appear to provide those missing guarantees. Add new versioned contracts or adapters when an approved implementation phase requires them.

## 4. Logical architecture

1. **Source Registry** — stable source and publisher identities, declared authority, source family, supported domains/regions, access policy, terms/robots review, expected formats, update cadence and lineage/dependency relationships.
2. **Connector Registry and Adapters** — typed adapters for approved HTTPS APIs/pages, manual uploads (CSV/XLSX/PDF), and explicitly approved feeds. Each connector declares supported source IDs, connector version, capabilities, limits and required configuration. No generic unrestricted crawler.
3. **Acquisition Orchestrator** — creates an auditable capture request, applies per-source policy, rate limits, timeouts, bounded retries and idempotency. Scheduling is a later, separately approved capability.
4. **Raw Evidence Vault** — immutable exact response bytes or original uploaded file, cryptographic digest, content length, media type, timestamps, URL/redirect chain, HTTP metadata, capture policy/worker version and storage reference. A changed byte sequence creates a new snapshot identity; never overwrite an existing snapshot.
5. **Parsing and Normalization** — deterministic, versioned parser maps raw evidence into candidate domain records. Preserve original strings and source row/page/JSON pointers. Parser output always references the exact evidence snapshot and parser version.
6. **Identity Resolution and Deduplication** — resolve draw, issuer, station, region, date, tier and definition version using explicit domain keys. Deduplicate identical upstream publications separately from independent source corroboration. Never merge generic and regional domain identities.
7. **Validation and Conflict Review** — run existing schema/domain validators, chronology and scope checks; compare candidate values across source snapshots; represent conflicts explicitly. Human review is required for unresolved or authority-sensitive conflicts.
8. **Dataset Assembly and Publication** — create immutable dataset versions with exact record membership/order, source coverage, gaps, validation policy, parser versions, evidence references and content identity. Only records passing the applicable validation/review policy can be published as `validated`.
9. **Quality and Operations Telemetry** — track freshness, completeness, parser failures, source availability, conflicts, review backlog, duplicate rate and acquisition latency. These are operational quality measures, not statistical evidence about lottery outcomes.

## 5. Evidence and provenance invariants

- Preserve exact original bytes/files and hash those exact bytes before decoding, parsing or normalization.
- A capture manifest is a receipt, not proof that a publisher is authentic or that the content is true.
- `declaredAuthority` is metadata. Authentication/attestation of publisher identity requires a separate trusted verification policy and must fail closed when evidence is unavailable.
- Every parsed candidate retains `sourceId`, `sourceRecordId`, `contentHash`, capture ID, parser ID/version and a precise location pointer (row, page, JSON path or equivalent).
- A corrected publication is a new immutable snapshot with a new ID/hash. Link it to the prior snapshot as a correction/supersession; do not mutate history.
- Retain publication time, retrieval time, effective date and draw date as distinct timestamps/dates.
- Preserve raw values alongside normalized values. For regional lottery results, digit strings such as `"07"` remain strings.
- Keep generic `DrawRecord` and regional `RegionalLotteryDraw` paths distinct.
- Never synthesize missing draws or treat calendar gaps as losses/failures.
- A dataset identity must include the exact eligible record set/order and versioned policy context; source capture hash alone is not dataset identity.
- Preserve rejected, pending, conflicting and superseded candidates and their review decisions as auditable evidence.

## 6. Source independence and conflict policy

A count of URLs is not a count of independent sources.

The Source Registry must eventually describe source lineage and dependency groups, such as syndication, mirrored pages, common upstream APIs or copied press releases. Corroboration reports distinguish:
- independent primary evidence;
- multiple channels controlled by the same publisher;
- secondary republication of a known upstream source;
- unknown or unverified dependency.

When values disagree:
1. retain every source snapshot and parsed candidate;
2. compare timestamps, effective dates, authority metadata and correction lineage;
3. produce a field-level conflict record with exact evidence references;
4. apply only a predeclared, domain-approved resolution rule;
5. otherwise leave the candidate blocked/pending human review.

Never majority-vote source copies or select the newest page without considering publisher correction/effective-time semantics. Secondary sources may help detect discrepancies but cannot alone establish issuer/station catalogue facts under the existing policy.

## 7. Connector security and operational policy

Every network connector must be allowlisted by source and HTTPS origin. Enforce:
- DNS and IP-range checks against loopback, private, link-local, multicast and reserved destinations, including after every redirect and DNS re-resolution;
- redirect count limits and origin-change policy;
- response-size, content-type, timeout and decompression limits;
- bounded retries with backoff and per-source rate/concurrency limits;
- safe parsing in bounded resource limits; no execution of downloaded scripts/macros;
- no forwarding credentials across origins and no secrets in logs;
- audit logs for request, policy decision, capture outcome and operator;
- respect for applicable access terms, robots/access restrictions and source owner policies.

A connector must not follow arbitrary URLs supplied by an untrusted page or parsed document. SSRF protection is mandatory before any production network fetch is enabled. The existing manifest validator's HTTPS and redirect-shape checks are not a substitute for runtime network enforcement.

Manual file import must retain the original uploaded file, validate allowed file types/size, avoid macro execution, and preserve sheet/page/row provenance.

## 8. Versioned contracts to add only when implementation is approved

Do not create empty placeholder APIs. Future versioned contracts should cover:
- `SourceDescriptor` and source-lineage/dependency group;
- `ConnectorDescriptor` and capability/configuration schema (secrets referenced, never embedded);
- `AcquisitionJob` / `CaptureAttempt` with idempotency and policy decision;
- immutable raw-evidence storage reference and integrity-verification result;
- parser descriptor and `ParsedCandidate` with evidence location pointer;
- domain-specific candidate envelopes for generic draws and regional draws;
- field-level conflict, adjudication and correction/supersession links;
- dataset assembly manifest with exact membership, ordering, coverage, parser and validation-policy versions;
- quality/freshness telemetry.

Contracts must remain transport-neutral and must not imply that storage, workers, scheduling or production routes exist.

## 9. Phase ownership and P3–P6 integration

### P3 — Research Measurement Contracts

- Reuse the current source evidence, capture request/manifest, evidence registries and provenance references.
- Document the MSDA boundary and required evidence linkage for research datasets/reports.
- Ensure P3 eligibility/report contracts can state source coverage, evidence references, parser/validation policy versions and completeness limitations where those inputs exist.
- P3 may consume already-reviewed local/imported evidence supplied through existing contracts; it does not implement live connectors, crawling, durable evidence storage, Scheduler jobs, API routes or UI.
- A capture manifest in `pending_review` is not an eligible validated draw.

### P4 — Evidence Quality and Statistical Falsification

- Define and test source-coverage, conflict, freshness and completeness diagnostics as dataset-quality metadata.
- Test whether source disagreements or source-dependent missingness affect the research sample.
- Keep source-dependence groups separate from independent corroboration counts.
- A dataset blocked by unresolved material conflict or insufficient provenance cannot silently enter confirmatory testing.
- P4 statistical null/surrogate tests remain distinct from MSDA source-quality checks. Source agreement does not establish a statistical anomaly or prediction.

### P5 — Acquisition Operations and Experiment Registry

- After separate approval, implement Source/Connector Registries, approved connector adapters, immutable raw-evidence storage, parser pipeline, identity resolution, conflict queue, dataset assembly, durable audit history and operational telemetry.
- Add scheduled acquisition only after connector security, rate limits, idempotency, retry and failure recovery are verified.
- Bind dataset, parser, source snapshots, acquisition policy, Git revision, CSI config and HEE evidence references into immutable experiment records.
- Persistence, background workers, production API and Scheduler integration each require explicit architecture/security approval.

### P6 — Evidence Command Center

- After separate UI/operations approval, expose source health, last capture, freshness, coverage, parser outcomes, conflicts, review backlog, dataset lineage and evidence references.
- Provide drill-through from a research result to dataset version, parsed candidate, exact source snapshot and original evidence.
- Keep operational quality separate from CSI/HEE research findings. No source-quality score may be presented as lottery predictability or fairness.

## 10. Acceptance criteria

- [ ] Existing evidence contracts and registries are reused; no duplicate v1 concepts are introduced.
- [ ] Raw source bytes/files are immutable and exact-byte hashed before parsing.
- [ ] Every parsed candidate links to exact source snapshot, hash, parser version and location pointer.
- [ ] Source authority declarations are not mistaken for publisher authentication.
- [ ] Source lineage distinguishes independent evidence from mirrors/republication.
- [ ] Conflicts remain explicit until a documented rule or human adjudication resolves them.
- [ ] Generic and regional records remain distinct; regional leading zeroes survive.
- [ ] No missing draw is synthesized and no nonvalidated candidate is silently promoted.
- [ ] Production connectors enforce allowlisting, SSRF/DNS/IP defenses, redirect limits, size/time limits and rate policies.
- [ ] P3 does not activate crawling, persistence, Scheduler, API routes or UI.
- [ ] P4 source-quality diagnostics do not replace statistical falsification.
- [ ] P5/P6 implementation requires separate approval and verification.
- [ ] All negative, conflicting and superseded evidence remains auditable.

## 11. Immediate next action

Integrate this design into the P3–P6 phase plan and continuity handoff. Continue P3 from its current ResearchEligibility test checkpoint; do not begin connector or persistence implementation under this architecture approval alone.
