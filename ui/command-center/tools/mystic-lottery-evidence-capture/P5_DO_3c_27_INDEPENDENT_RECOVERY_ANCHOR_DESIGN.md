# P5.DO.3c.27 — Independent Recovery Anchor & Rollback Detection Design

Date: 2026-12-05
Branch: `main`
Baseline: `f4593e8544564ab68c517c7a124e0af6cca9688f`
Status: DESIGN BASELINE — SYNTHETIC LOCAL IMPLEMENTATION ONLY; NO EXTERNAL ANCHOR AUTHORIZED

## 1. Objective

Detect rollback of the local audit database, checkpoint outbox, archive database, or any combination of those stores to an older internally valid snapshot.

P5.DO.3c.26 demonstrated that the worker detects an archive-only rollback while the audit outbox remains current. That test does not prove detection if the archive and outbox are rolled back together. This phase introduces a separately administered monotonic recovery reference, called the Independent Recovery Anchor (IRA).

The anchor is an external trust-domain contract. A local test double can validate protocol behavior but must never be described as independent custody.

## 2. Security claim and non-claim

**Intended claim:** if the trusted anchor service retains a later committed anchor and its signing/administrative trust domain is not compromised together with the local SQLite stores, restoring local stores to an earlier state is detectable before the worker accepts the state as current or declares a capture session complete.

**Not claimed:** an anchor file, another SQLite database, another directory, another GitHub repository under the same owner, or a second copy controlled by the same credentials is not an independent anchor. A local fake only simulates the protocol.

## 3. Trust domains

| Domain | Contents | Required separation |
|---|---|---|
| D1 — Local mutable state | Audit events/hash chain, checkpoint outbox, SQLite archive | May be lost, replaced, or rolled back as one failure domain |
| D2 — Anchor authority | Monotonic anchor sequence, latest committed anchor digest and immutable history | Must reject stale, duplicate-conflicting, skipped, or non-successor updates; administration and recovery must not be controlled by D1 credentials |
| D3 — Anchor signing identity | Dedicated Ed25519 key and key ID/version for anchor statements | Must be distinct from archive/checkpoint signing identity; private key must not be stored in D1 |
| D4 — Verification policy | Trusted anchor public keys, revocation and historical verification policy | Must be recoverable independently from D1 and protected against silent rollback |
| D5 — Recovery operator | Reads anchor, compares local state, performs restore and records evidence | Must not silently reset/replace the anchor to make stale local state pass |

## 4. Anchor statement

Version 1 of a signed anchor statement must bind, at minimum:

- Domain separator and schema version.
- Monotonic `anchorSequence`.
- Digest of the immediately preceding anchor statement (null only at genesis).
- Archive chain head: `archiveSequence` and `archiveHeadCheckpointDigest`.
- Latest checkpoint identity: checkpoint sequence and canonical checkpoint digest.
- Audit chain head: audit event sequence and audit head hash.
- Canonical UTC issue timestamp.
- Dedicated anchor signer key ID and key version.
- Ed25519 signature over the canonical statement payload.

All hashes must be lowercase 64-character SHA-256 hex strings. Sequences must be non-negative safe integers. Genesis is represented explicitly: an empty archive has `archiveSequence=0` and `archiveHeadCheckpointDigest=null`; an absent checkpoint has `checkpointSequence=0` and `checkpointDigest=null`. A real empty-audit checkpoint may also have `checkpointSequence=0` with a non-null digest. An empty archive must not be confused with an unknown or unavailable anchor.

The signed statement is a claim about a precise local verified prefix. It must not contain credentials, source evidence bytes, manifests with personal data, or production secrets.

## 5. Anchor service contract

The provider-neutral port must expose:

1. Read the latest committed anchor and enough authenticated history to validate its predecessor linkage, or return a provider-authenticated latest receipt with an explicit trust contract.
2. Append/advance using compare-and-append semantics against the expected previous anchor sequence and digest.
3. Guarantee that accepted anchor sequence is strictly monotonic and that an existing sequence cannot be replaced with different bytes.
4. Return the exact committed canonical bytes/receipt for read-back verification.
5. Fail closed on stale compare values, conflicting bytes, sequence gaps, unknown/revoked keys, unavailable state, or ambiguous write outcomes.

A successful write response alone is insufficient. The caller must read back the committed statement and verify exact bytes, signature, predecessor linkage, and the provider's monotonic head before treating it as committed.

## 6. Worker ordering and invariants

For each checkpoint batch:

1. Verify the local audit chain and complete archive chain.
2. Verify the checkpoint and archive-link signatures using the approved historical trust policy.
3. Confirm exact archive bytes and archive position by read-back.
4. Construct the next anchor statement using the verified audit and archive heads.
5. Submit with compare-and-append against the latest known anchor.
6. Read back and verify the committed anchor.
7. Only then permit the capture session completion boundary to be declared satisfied.

The anchor update must be idempotent. A retry must reuse the exact prepared anchor bytes, not generate a new timestamp/signature/sequence. If the provider committed but the response was lost, read the current anchor and accept only an exact byte match at the intended sequence. Any different statement at that sequence is a hard conflict.

### Recovery comparison

- **Local state behind anchor:** rollback/truncation detected. Fail closed; do not lower, reset, or overwrite the anchor. Restore the missing suffix from a verified surviving source.
- **Local state exactly matches anchor:** state is anchored, subject to full signature and chain verification.
- **Local state ahead of anchor:** possible crash after local archive read-back but before anchor commit. Verify the entire local chain and exact prepared outbox entry, then attempt the next anchor advance. Do not mark the daily session complete until anchor read-back succeeds.
- **Anchor unavailable or unverifiable:** fail closed for completion. Do not infer that local state is current.
- **Anchor sequence/head conflict:** fail closed and require explicit recovery investigation.

An anchor must bind both archive and audit heads. Binding only archive sequence is insufficient if the audit database and outbox can be rolled back together.

## 7. Synthetic-only test matrix

The local implementation must use a dedicated synthetic anchor key and an in-memory test provider that models monotonic compare-and-append. It must not write the anchor into the same SQLite file or directory as the archive/outbox and must clearly label the provider as a test double, not independent custody.

Required tests:

1. Valid genesis anchor and monotonic advancement over at least three checkpoints.
2. Exact retry after an ambiguous commit response returns the same committed bytes without creating a second sequence.
3. Reject stale expected sequence/digest.
4. Reject conflicting bytes for an already committed sequence.
5. Roll back archive only while outbox and anchor remain current — detect.
6. Roll back outbox only while archive and anchor remain current — detect.
7. Roll back archive and outbox together while anchor remains current — detect (primary acceptance case).
8. Replace local state with a different but internally valid older snapshot — detect by anchor mismatch.
9. Anchor unavailable, malformed, signature-invalid, unknown-key, and revoked-key cases — fail closed.
10. Attempt to reset/rollback the anchor provider — provider contract must reject it; test double must model this explicitly.
11. Crash/fault between local archive ACK, anchor append, and anchor read-back — exact retry recovers without signing a different statement.
12. Verify RPO completion gate: a capture/session is not declared complete before anchor read-back succeeds.

## 8. Acceptance criteria

- A valid later anchor detects simultaneous rollback of archive and outbox to an older valid snapshot.
- The anchor is signed by a dedicated identity distinct from the archive/checkpoint key.
- Anchor statements bind audit head, archive head, checkpoint identity and predecessor anchor digest.
- Monotonic compare-and-append and exact read-back are required.
- All fault cases fail closed; retry reuses exact prepared bytes.
- Tests use synthetic data and test-only keys only.
- No claim of independent custody is made from the local test double.
- RPO=0 after daily session completion remains a target; completion is gated on successful anchor commit/read-back.
- RTO <= 60 minutes remains a target and must be measured in a complete restore drill.

## 9. Explicitly out of scope

- Creating GitHub Releases, Drive folders, cloud buckets, or any other external destination.
- Uploading or transferring any bytes, including synthetic bytes, to an external provider.
- Production evidence, production keys, OAuth tokens, credentials, recovery codes, or database contents.
- Paid plans, billing changes, retention purchases, or account configuration.
- Claiming WORM, independent custody, provider independence, or production readiness.

External anchor implementation requires separate owner approval for the specific destination, independent confirmation of access/ownership/privacy/quota/billing controls, and explicit synthetic-only/test-key authorization. Those gates are not granted by this design.

## 10. Current disposition

P5.DO.3c.27 starts with this design baseline. Implementation should proceed in two controlled increments:

- **27.1:** pure canonical anchor statement, dedicated signing/verification logic, provider-neutral monotonic anchor port, and deterministic unit tests.
- **27.2:** worker reconciliation and crash/retry integration using only an in-memory synthetic provider, including simultaneous archive+outbox rollback detection.

### 27.2 implementation notes (synthetic local only)

The read-only reconciliation gate verifies the signed anchor, the local audit chain and its hash at the anchored prefix, the complete archive chain, and exact bindings between archived archive entries and `archived_verified` outbox rows. It distinguishes an unavailable/invalid anchor, invalid local state, a detected rollback, a verified local state ahead of the anchor, and an exact anchored match.

The first reconciliation slice is now complemented by an anchor-advancement orchestration function. It verifies local audit/archive/outbox state, signs the next anchor, persists exact canonical bytes through a prepared-anchor store port before CAS, performs provider read-back, verifies the trusted-key signature, and clears prepared bytes only after verification. It handles the commit-response-lost case by accepting only the exact prepared statement already present at the provider head. Synthetic tests cover explicit empty genesis, local-audit-ahead advancement, and exact retry after a simulated lost response.\n\nA SQLite prepared-anchor journal now implements the store port using a persistent local database, WAL and FULL synchronous commits. It enforces one exact prepared statement, rejects conflicting bytes, survives close/reopen, and only clears the exact statement after provider read-back. This journal remains in D1 and is only crash-recovery state; it is not the independent anchor.\n\nThe Worker now accepts an optional independent-anchor configuration. When enabled, it reconciles/advances the anchor after archive recovery before reserving/returning a capture, and again after audit append plus archive recovery before marking the attempt `audited`. It resolves the archive public key through the trusted archive-key resolver to check key separation. If the anchor authority/read-back fails, the attempt remains `stored` rather than `audited`. The in-memory provider remains a protocol test double only. The new advancement, SQLite-journal, and Worker-gate tests have been authored but still require execution on Machine 2; full 27.2 acceptance remains unverified until those tests and typecheck are reported.



The next crash/rollback test slice extends the synthetic Worker integration coverage:
- If archive publication/read-back has completed but anchor advancement is interrupted before CAS, the attempt remains `stored`; a retry advances the anchor and marks the same attempt `audited` without refetching source bytes.
- If the anchor provider commits the exact candidate but loses the response, the Worker remains `stored`; retry consumes the persisted prepared bytes, verifies the exact committed head, and completes without creating a second anchor sequence.
- Reconciliation tests now cover audit-only rollback and simultaneous rollback of audit, archive, and outbox to an older internally valid snapshot.

These tests are authored on `main`; they are not considered passed until run on Machine 2. The synthetic in-memory provider still does not prove independent custody, and the full acceptance matrix (including provider reset/rollback resistance, malformed/revoked anchor cases, and a measured restore drill) remains open.



## 11. P5.DO.3c.27.3 — Anchor authority hardening (synthetic only)

Scope for this increment:
- Exercise reconciliation fail-closed behavior when the provider head metadata does not match its canonical statement.
- Exercise a provider response whose statement digest is internally consistent but whose Ed25519 signature is invalid.
- Exercise trusted-key revocation at the reconciliation boundary, not only in the pure signature helper.
- Exercise provider monotonicity by attempting to replay the genesis statement after sequence 2 is committed; the stale predecessor/CAS base must be rejected and the latest head must remain sequence 2.
- Keep all fixtures in-memory, synthetic, and test-key-only. No real provider adapter, external service, transfer, billing, or retention changes are in scope.

The corresponding tests have been authored on `main` but are pending execution on Machine 2. They do not establish provider-side durability, history availability, independent administration, or rollback resistance beyond the deterministic in-process test double.

Exit criteria for this increment also require a recovery-drill harness that records elapsed restore time and verifies the full expected checkpoint chain plus checkpoint/archive-link signatures. RTO <= 60 minutes and RPO = 0 after session completion remain targets until an actual measured drill is completed; no target is declared achieved by unit tests.

A real independently administered anchor provider remains a separate future authorization and evidence exercise. Production readiness remains BLOCKED.


### 27.3 synthetic recovery-drill harness (authored; Machine 2 verification pending)

A provider-neutral local harness now copies the complete signed archive chain from genesis into an empty restore target. Before copying, it verifies the source chain and compares its archive sequence and head checkpoint digest against the independently supplied expected anchor head. Each entry is appended as exact canonical bytes and immediately read back byte-for-byte. The restored destination is then fully reloaded and verified for sequence continuity, checkpoint signatures, archive-link signatures, record order, and exact anchored head.

The harness reports restored record count, archive sequence, head digest, and elapsed monotonic milliseconds. Synthetic tests cover a complete three-entry restore, source-behind-anchor rejection, invalid source signing-key verification, and monotonic clock regression. This is a deterministic local protocol drill only: its elapsed time does not establish production RTO, and the in-memory destination does not establish independent custody. Full audit database + outbox + archive restoration and a measured operational drill remain open.


### 27.3a — canonical full-local recovery snapshot contract (authored; Machine 2 verification pending)

A provider-neutral snapshot envelope now models the complete local recovery set:
- exact canonical audit event JSON plus chronological audit hash-chain rows;
- checkpoint outbox rows, including state and exact prepared archive-entry bytes;
- exact canonical archive-chain entry strings in archive sequence order.

The snapshot is content-addressed with SHA-256 over canonical payload JSON. Parsing rejects unknown envelope fields, non-canonical JSON, malformed event identities, event/chain count divergence, discontinuous audit sequence or predecessor hashes, incorrect event/chain digests, out-of-order or malformed outbox rows, and malformed archive entries.

The validation function verifies the snapshot against a separately supplied signed anchor and trusted key resolvers. It verifies the complete archive chain and checks the audit, archive, and checkpoint prefixes at the anchor's recorded positions. A local snapshot may legitimately be ahead of the anchor after a crash between archive acknowledgement and anchor advancement; validation therefore requires the anchored prefix to match, not that the current local head equal the anchor head. An older or divergent snapshot fails closed.

This increment defines and validates a recovery snapshot only. It does not yet export rows directly from the SQLite audit sink, import into a SQLite restore target, or provide atomic database replacement. No source database is modified. The authored unit tests cover canonical round-trip, digest tampering, malformed audit ordering/counts, trusted genesis verification, unknown anchor key, and snapshot-behind-anchor rejection. Machine 2 test and TypeScript verification are required before this slice is accepted.


### 27.3b — SQLite snapshot export and restore primitives (authored; Machine 2 verification pending)

The SQLite audit sink now exposes a transactionally consistent read export of audit event JSON, chronological hash-chain rows, and checkpoint outbox rows. Export verifies the audit chain first and rejects orphaned/missing event rows. The separate SQLite archive provider exports exact canonical entry bytes only after full-chain verification.

Restore primitives target newly created empty databases only:
- Audit events, chain rows, and outbox are inserted in one `BEGIN IMMEDIATE` transaction; event identity, event digest, chain continuity (via post-insert verification), canonical checkpoint JSON, and prepared archive-entry identity are checked. Any failure rolls the audit transaction back.
- Archive entries are restored in order from genesis, with exact-byte read-back after each append and a final full-chain/signature verification.
- SQLite cannot atomically commit across the audit and archive database files. A failed multi-database restore therefore leaves a disposable partial target; the recovery operator must discard both target files and restart into fresh empty targets. Never point the live worker at a partially restored target.
- These primitives do not replace the final orchestration gate: the complete reconstructed snapshot must still be parsed, verified against the independently supplied signed anchor, and reconciled across audit, outbox, and archive before activation.

No automatic source database replacement, filesystem swap, external transfer, or cloud destination is implemented. Machine 2 must run targeted tests and the TypeScript project check before this increment is accepted.


### 27.3b.1 — anchored SQLite export/restore orchestration (authored; Machine 2 verification pending)

A single orchestration boundary now joins the existing audit/outbox and archive SQLite primitives:

1. Export audit events, audit-chain rows, and checkpoint outbox from one SQLite read transaction.
2. Export exact archive-entry bytes only after complete archive-chain verification.
3. Construct the canonical content-addressed snapshot and verify its audit, archive, and checkpoint prefixes against the separately supplied signed recovery anchor and trusted keys before returning it.
4. Before restore, re-parse and re-serialize the envelope and re-verify the signed anchor.
5. Restore audit/outbox into an empty audit target, then restore the exact archive entries into an empty archive target.
6. Re-export both targets, rebuild the snapshot, require byte-identical canonical serialization, and verify the signed anchor again before reporting success.

If either restore phase or final read-back fails, the orchestration throws an explicit instruction to discard BOTH target databases. It does not activate, replace, or switch any live database. Cross-file SQLite atomicity is not claimed.

Synthetic integration tests now exercise a signed one-checkpoint source through export, restore, exact-byte read-back, and anchor verification; reject an invalid anchor before either target is written; and prove that an archive-target failure after audit restore marks both targets disposable. These tests remain authored, not passed, until run on Machine 2. This local synthetic integration does not prove independent custody, WORM retention, production RPO/RTO, or production readiness.


### 27.3b.2 — semantic binding of audit, checkpoint outbox, and archive (authored; Machine 2 verification pending)

Snapshot validation now checks cross-component meaning, not only each component's shape and local signatures:

- Every outbox checkpoint sequence must be within the exported audit-chain length. Its Merkle root and head-chain hash must match the exact audit-chain prefix ending at that sequence.
- Where a prepared/archive entry exists, the outbox checkpoint JSON must equal the checkpoint embedded in that exact archive record, and the checkpoint signature must verify under the archive record's trusted key identity.
- A prepared entry not yet present in the archive is accepted only as the next candidate after the complete archived prefix; its checkpoint signature and signed archive-link chain are verified against the trusted archive key resolver.
- Every archive record must have one exact matching outbox row. Orphan archive records, missing acknowledged entries, record-ID/sequence mismatches, or differing canonical bytes fail closed.
- The signed anchor cannot claim a checkpoint sequence beyond its audit event sequence. The anchor's checkpoint identity must still match its archived, acknowledged outbox/archive pair.
- Outbox timestamps and checkpoint envelope fields are validated more strictly before restore.

Synthetic tests cover a validly signed but audit-detached checkpoint, an archive entry without an outbox row, and the legitimate prepared-entry crash window (entry signed and persisted but not yet published). This specifically preserves the archive-append/outbox-ack crash recovery path while rejecting unrelated but individually valid records.

Known boundary: a pending outbox row has no archive record yet and the current persisted outbox schema does not store checkpoint signer key ID/version separately. Its checkpoint structure and audit-prefix Merkle/head binding are checked, but independent signature verification is deferred until the exact prepared archive entry supplies the trusted signer identity. Extending signer identity into pending outbox metadata is a separate schema/versioned change, not silently inferred here.

All tests in this increment are authored on main; they remain unverified until Machine 2 runs the targeted Vitest suites and TypeScript project check. This is local synthetic integrity validation only and does not establish independent custody, WORM retention, measured RPO/RTO, or production readiness.


### 27.3b.3 — restore preflight, failure containment, and fresh-pair retry (authored; Machine 2 verification pending)

The SQLite restore orchestrator now performs a read-only preflight against both targets before the first write. The audit target must have zero audit events, chain rows, and outbox rows; the archive target must have zero canonical entries and pass its empty-chain export check. A non-empty target pair is rejected before either database is mutated.

The two database files still cannot participate in one SQLite transaction. If an injected interruption or archive restore failure occurs after audit restore commits, the orchestration reports both files disposable. The integration test abandons that partial pair and retries the same verified snapshot only into a newly created empty audit/archive pair; the fresh pair must pass exact read-back and full anchor verification.

The preflight narrows avoidable partial restores but is not a cross-process lock or atomic two-file reservation. Callers must ensure exclusive ownership of fresh restore targets for the duration of the operation and must never activate a target pair after any restore exception. No automatic deletion, replacement, or live-database switch is performed.

Synthetic tests now cover: non-empty archive target rejected before audit mutation; injected archive interruption after audit restore; explicit disposal of the partial pair; and successful retry using two fresh SQLite files. Machine 2 Vitest and TypeScript results are required before acceptance. This remains a local synthetic drill and does not establish production RTO, independent custody, WORM retention, or production readiness.


### 27.3c.1 — Verified recovery activation gate (authored; Machine 2 verification pending)

Added `LotteryEvidenceCaptureRecoveryActivation.ts` as a provider-neutral promotion gate. It does not rename, copy, delete, overwrite, or replace either SQLite database. It changes only a single live-state pointer through an injected activation-store contract.

Before promotion, the gate:
- Re-exports the audit events, audit chain, checkpoint outbox, and exact archive entry bytes from the proposed restored pair.
- Reconstructs the canonical recovery snapshot and requires byte-for-byte equality with the previously verified snapshot.
- Re-verifies the complete snapshot against the supplied signed independent anchor and trusted archive keys.
- Requires distinct, validated audit/archive store identities.
- Uses one atomic generation compare-and-swap for the live-state pointer and requires exact read-back.

Failure behavior:
- Snapshot mismatch or anchor verification failure: no activation-store write.
- Stale generation / CAS conflict: fail closed; do not overwrite the current live pointer.
- Lost CAS response: read back once and accept only the exact intended pointer; otherwise report an ambiguous outcome for manual reconciliation. Never blindly retry with a new generation.
- Exact repeat of the already active candidate: return `already_active` without incrementing generation.

The activation-store interface is a contract, not a production implementation. Its real implementation must provide durable atomic CAS and read-back under a separately reviewed concurrency and crash model. Test doubles prove only state-machine behavior. No automatic database-file promotion, deletion, rollback, or live-handle replacement is implemented. Machine 2 Vitest and TypeScript verification are pending. This does not establish independent custody, measured RPO/RTO, or production readiness.


### 27.3c.2 — Durable SQLite activation pointer (authored; Machine 2 verification pending)

Added `SqliteLotteryEvidenceCaptureRecoveryActivationStore.ts`, a persistent local implementation of the activation-store contract:
- Rejects blank and `:memory:` database paths.
- Uses SQLite WAL, `synchronous=FULL`, and a bounded busy timeout.
- Stores exactly one active pointer row with a monotonically increasing generation.
- Performs generation compare-and-swap inside `BEGIN IMMEDIATE`; SQLite serializes competing writers, and a stale expected generation returns `false` without modifying the pointer.
- Validates pointer shape and consecutive generation before writing, and validates persisted pointer shape again on read.
- Close/reopen reads the committed pointer rather than resetting to genesis.

Synthetic tests cover persistent close/reopen, empty genesis, stale CAS, two independent connections attempting the same expected generation, malformed updates, persistent-path enforcement, and closed-store behavior.

Crash model and boundary:
- A process restart after a successful SQLite commit must observe the committed pointer; a process interruption before commit relies on SQLite transaction recovery and must leave either the prior committed pointer or the complete next pointer, never a partially updated row. The current test suite covers close/reopen and transaction-level CAS behavior; an actual process-kill/power-loss drill remains pending.
- This SQLite pointer is local mutable state. It is not an independent monotonic authority, WORM storage, or protection against an administrator replacing the database file.
- The provider-neutral activation gate still requires exact read-back after CAS. A lost response is resolved only by exact pointer read-back; otherwise the result remains ambiguous and requires manual reconciliation.
- No live database file is renamed, overwritten, deleted, or switched. This increment implements durable pointer persistence only, not production live-handle promotion.

Machine 2 Vitest and TypeScript verification are pending. No production readiness, independent custody, or measured RPO/RTO claim is made.

### 27.3c.3.1 — independent OS-process CAS contention test (authored; Machine 2 verification pending)

The durable SQLite activation-store test suite now launches two independent Node.js OS processes against the same persistent SQLite file. Both processes initialize before a shared filesystem barrier releases them to submit different candidate pointers with the same expected generation (0). Each process reads back the pointer after its CAS attempt.

The test requires exactly one successful CAS, identical observed pointers from both processes, generation 1, and exact agreement with a third observer connection. This closes the previous test gap between two connections in one process and two independent processes contending on the SQLite writer lock.

This is a deterministic process-concurrency test, not a power-loss test. It does not simulate kernel termination during SQLite commit, storage-controller cache loss, filesystem corruption, or host failure. No live database handles are switched and no external destination or data transfer is involved. Machine 2 must run the test and typecheck before this slice is accepted.

### 27.3c.3.2 — terminate process before activation COMMIT (authored; Machine 2 verification pending)

A child OS process opens the initialized activation SQLite database, begins an IMMEDIATE transaction, inserts a candidate pointer without committing, signals that the uncommitted write has been reached, and remains alive. The parent terminates the child process, waits for process exit, then opens a fresh activation-store connection.

Acceptance criteria: recovery reads no active pointer (the uncommitted row must not become visible); a new generation-1 CAS then succeeds and reads back exactly. This tests process termination with an open uncommitted SQLite transaction under the local test filesystem. It is not a power-loss or storage-device failure simulation, and does not establish behavior under every filesystem or hardware cache failure mode.

### 27.3c.3.3 — terminate process after COMMIT, before caller response (authored; Machine 2 verification pending)

A child OS process calls the production activation-store CAS method. Only after the method returns (its SQLite COMMIT has completed) does the child create a marker and intentionally withhold its result while remaining alive. The parent waits for that marker, terminates the child, and opens a fresh store connection.

Acceptance criteria: the fresh process reads the exact committed pointer; retrying the old expected generation with a different candidate returns false; the committed pointer remains unchanged. This models a lost caller response after a successful commit. It is not a power-loss or storage-device failure simulation.

### 27.3c.3.4 — WAL crash recovery and checkpoint (authored; Machine 2 verification pending)

A child process opens the production SQLite activation store, performs a generation-0-to-1 CAS, signals only after the CAS method returns, and remains alive so its SQLite connection is still open. The parent verifies that the database WAL file exists and contains frames, terminates the child, then opens a fresh store to force SQLite WAL recovery.

Acceptance criteria: the recovered pointer exactly matches the committed candidate; an explicit `PRAGMA wal_checkpoint(TRUNCATE)` reports no busy reader/writer; after checkpoint and another fresh reopen, the same pointer remains; retrying the old generation with a conflicting candidate returns false and leaves the pointer unchanged. This is a local process-termination/WAL recovery test, not a power-loss or hardware-cache durability test.

### 27.3c.3.5 — combined activation crash-recovery regression (authored; Machine 2 verification pending)

A single integrated regression now exercises the durable activation pointer through one persistent SQLite database and one monotonic generation sequence:

1. Two independent OS processes contend on generation 0; exactly one CAS may commit generation 1, and both process observations must agree.
2. A separate child process commits generation 2 through the production activation-store API, signals after COMMIT, and remains alive with its SQLite connection open. The parent verifies WAL frames exist, terminates the child, and requires a fresh connection to recover the exact generation-2 pointer.
3. An explicit WAL `TRUNCATE` checkpoint must report no busy connection. A further reopen must preserve the exact generation-2 pointer.
4. A child then opens an IMMEDIATE transaction and attempts an uncommitted direct update to generation 3. After process termination, a fresh connection must still read the exact generation-2 pointer.
5. A stale generation-1 retry with a conflicting generation-2 candidate must return false and leave generation 2 unchanged.

This combined test is a deterministic local process-termination regression. It is not a power-loss, storage-controller cache-loss, filesystem-corruption, or hardware-failure test. It does not establish WORM retention, independent custody, production RPO/RTO, or production readiness. Machine 2 Vitest and TypeScript verification are required before acceptance.

### 27.3c.4 — recovery activation integration and end-to-end verification (design proposal)

#### Current integration gap

The existing pieces are individually implemented:
- LotteryEvidenceCaptureSqliteRecovery.ts verifies a signed snapshot, preflights two empty restore targets, restores audit/outbox and archive, then requires exact canonical read-back. A failure after the first database commits makes BOTH targets disposable.
- LotteryEvidenceCaptureRecoveryActivation.ts re-exports the proposed pair, requires exact snapshot equality, verifies the signed anchor, and performs generation CAS with exact pointer read-back.
- SqliteLotteryEvidenceCaptureRecoveryActivationStore.ts persists the single live-state pointer in SQLite and has passed the combined local process crash-recovery regression in 27.3c.3.

They are not yet an end-to-end recovery activation workflow. In particular:
1. The activation API accepts auditStoreId/archiveStoreId separately from the target handles; it cannot prove those identifiers actually name those handles.
2. The pointer persists store IDs, but there is no resolver contract that maps a pointer back to the exact store pair after a process restart.
3. There is no single orchestrator enforcing fresh-pair allocation, restore failure disposal, identity binding, promotion, and post-promotion resolution as one ordered workflow.
4. A successful pointer CAS alone does not prove the application can reopen and use the pointed-to pair after restart. The capture worker currently receives audit/archive dependencies directly and does not resolve them through this live-state pointer.

#### Proposed scope

Add a provider-neutral recovery orchestration layer, proposed file:
LotteryEvidenceCaptureRecoveryOrchestrator.ts

The design has four explicit boundaries:

**A. Fresh target-pair factory**

A factory creates a new, exclusive candidate pair and returns:
- a stable, validated auditStoreId;
- a stable, validated archiveStoreId, distinct from the audit ID;
- the audit and archive store handles;
- a pair/candidate identity and a lifecycle state that prevents reuse after any restore failure.

The IDs must be minted or attested by the factory/provider, not supplied as unrelated caller strings. The factory must guarantee exclusive ownership of both empty targets until the orchestration completes. If either restore phase fails, the pair is marked abandoned/disposable and cannot be passed to activation or reused for a retry. The orchestrator must not delete files automatically.

**B. Recovery store resolver**

Define a resolver that accepts the persisted live-state pointer and returns the store pair identified by its auditStoreId/archiveStoreId. It must reject unknown, mismatched, retired, partial, or cross-paired identities. The resolver must not trust filesystem paths supplied by an untrusted pointer; stable IDs map through provider-owned configuration/catalog. For the local synthetic drill, a deterministic test registry may map IDs to known temporary SQLite paths. This test registry is not a production store catalog.

**C. Ordered recovery orchestration**

The orchestrator performs, in order:
1. Parse/canonicalize the supplied snapshot and verify it against the supplied signed anchor and trusted archive keys before target allocation.
2. Allocate one new exclusive target pair from the factory; verify the pair is empty and its IDs are distinct and valid.
3. Restore using restoreLotteryEvidenceCaptureSqliteRecoverySnapshot. Any exception abandons the entire pair; no activation-store write is permitted.
4. Re-export through the returned handles and verify exact snapshot bytes and signed anchor again.
5. Bind the candidate's store IDs to the exact factory-issued pair identity; do not accept caller-supplied ID/handle combinations.
6. Promote through promoteLotteryEvidenceCaptureRecoveryCandidate using the durable activation store's CAS.
7. Read the pointer back exactly, resolve it through the resolver, and verify that the resolved pair maps to the same provider-issued identities and re-exports the same snapshot digest/bytes.
8. Return an activated/resolvable result only after all required read-backs pass.

A CAS conflict must not overwrite the current pointer. A lost response may be accepted only through exact pointer read-back. If a pointer is committed but the resolver or post-activation verification then fails, do not blindly roll the pointer backward or delete either pair. Return a distinct committed-but-unresolvable/manual-reconciliation outcome, preserve both pairs, and block normal use until reconciliation. A new generation is not created as an automatic retry.

**D. Startup/live-state resolution**

Add a provider-neutral read path that:
- reads the current pointer;
- validates its exact schema, generation, digest and identities;
- resolves the referenced pair through the trusted resolver;
- re-exports the pair and checks the pointer payloadDigest against the canonical snapshot;
- verifies the snapshot against the trusted signed anchor/key resolvers before exposing handles.

No fallback to an older pair is automatic. If the pointer is missing, malformed, references unknown IDs, or its pair fails verification, the system fails closed and reports recovery-required/manual reconciliation. Do not silently select source databases or a prior generation.

#### Required synthetic end-to-end test matrix

Use synthetic fixtures, temporary local SQLite files, generated test-only Ed25519 keys, and an injected deterministic registry/factory. Do not use production records or keys.

1. Happy path: export a signed source snapshot; allocate a fresh pair; restore; promote; resolve the pointer; verify exact pair IDs, snapshot digest, canonical bytes and signatures.
2. Restart path: close all handles and activation store; recreate the resolver from the deterministic test registry; reopen the activation store; resolve and verify the same active pair.
3. Restore failure: inject audit or archive restore failure; prove no pointer change, pair marked abandoned, and retry allocates two new store IDs/targets.
4. Pre-promotion mismatch or invalid anchor: prove no CAS attempt and no pointer change.
5. CAS stale-generation conflict: prove the current pointer and its resolved pair remain unchanged.
6. Lost CAS response: accept only exact read-back; a nonmatching or unavailable read-back returns ambiguous/manual-reconciliation without a second write.
7. Identity substitution: pair IDs from one factory allocation cannot be combined with handles from another pair; resolver rejects cross-paired or unknown IDs.
8. Post-commit resolution failure: preserve the committed pointer and both candidate/source pairs; report committed-but-unresolvable and do not auto-rollback.
9. Startup fail-closed: missing pointer, malformed pointer, missing store mapping, digest mismatch and invalid anchor never expose store handles.
10. Idempotent retry: an exact already-active candidate returns already_active and does not increment generation or allocate/restore another pair.

#### Acceptance gates

- One orchestration entry point owns the full ordering; callers cannot invoke promotion with arbitrary unrelated IDs/handles through this path.
- Target-pair identity is factory-issued and resolver-verifiable across close/reopen.
- No activation write occurs before both restored stores pass exact snapshot read-back and signed-anchor verification.
- After activation, a fresh resolver/activation-store instance can reopen the exact pair and re-verify its bytes and signatures.
- Every failure state is explicit: rejected-before-write, restore-abandoned, CAS-conflict, ambiguous-commit, committed-but-unresolvable, or active-and-verified.
- Existing worker wiring is not silently changed. A later separately reviewed increment must define how the runtime obtains its live audit/archive dependencies from the resolved pointer and how to drain/replace in-flight handles safely. Until then, this increment proves the recovery activation control plane and startup resolution contract, not automatic worker hot-swapping.
- No automatic deletion, overwrite, rename, source-pair mutation, or fallback rollback is permitted.

#### Explicit non-goals and limitations

This is a local synthetic integration and restart-verification increment. It does not add a production store catalog, cross-host resolver, WORM custody, independent monotonic authority, power-loss/hardware failure proof, production live-handle switching, or measured RPO/RTO. It does not change capture behavior or activate any production data. Any real deployment requires a separately reviewed provider identity, durable registry, trust-root lifecycle, concurrency model and operational drill.

Implementation must begin only after this design proposal is reviewed. Machine 2 verification remains the acceptance authority for the resulting code.
