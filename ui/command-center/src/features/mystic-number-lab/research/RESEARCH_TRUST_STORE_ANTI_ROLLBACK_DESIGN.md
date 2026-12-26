# Mystic Number Lab — trust-store integrity and anti-rollback design

Checkpoint: **P5.9.7–P5.9.15 — design and Windows feasibility audit**

Date: 2026-12-26

Status: **design/audit only**. No Production trust root, trust-store manifest,
anti-rollback state, TPM NV index, external witness, trusted clock, service
identity, ACL, or Production execution authority has been provisioned.

## 1. Purpose and security boundary

The signed research approval envelope verifies an approval against a
caller-supplied trust store. It does not authenticate distribution of that
trust store, prevent rollback of trust material, establish trusted time, or
authorize Production execution.

This document records the proposed trust-store update protocol and the
Windows/TPM feasibility evidence collected so far. It does not authorize
implementation, TPM provisioning, ACL changes, service installation, or
Production unlock.

## 2. Proposed trust-store manifest v1

A separately pinned root public key authenticates a manifest that binds the
digest of the research trust store. The root signing key is independent of
research approval signing keys; approval keys cannot authorize trust-store
updates.

Proposed fields:

- `schemaVersion`: integer `1`
- `manifestId`: unique manifest identifier
- `generation`: monotonically increasing positive integer
- `issuedAt`, `expiresAt`: canonical UTC timestamps
- `trustStoreDigest`: SHA-256 digest of the exact trust-store bytes
- `previousManifestDigest`: previous accepted manifest digest, or null for
  bootstrap
- `rootKeyId`: identifier of the pinned root key
- `algorithm`: `Ed25519`
- `signature`: canonical Base64 signature

The signature covers every field except `signature`, using canonical JSON
(recursively sorted object keys, stable array order, finite JSON numbers and
no non-JSON values) and domain separation:

`MysticOS Mystic Number Lab trust store manifest v1`

This is a proposal, not an implemented or accepted wire contract.

## 3. Verification and state-transition proposal

1. Validate exact manifest schema and canonical encodings.
2. Resolve `rootKeyId` only against a public root key pinned outside the
   mutable trust store.
3. Verify the Ed25519 signature over the domain-separated canonical payload.
4. Enforce manifest time validity using a trusted time source; ordinary
   system wall-clock time is not trusted evidence by itself.
5. Hash the exact trust-store bytes and compare with `trustStoreDigest`.
6. Validate the research trust-store schema and its approval-key grants.
7. Enforce monotonic generation and previous-manifest linkage against
   independently protected state.
8. Persist the accepted manifest and monotonic state with crash-safe,
   concurrency-safe transition semantics; accept only after durable commit.

Proposed anti-rollback state:

- `highestAcceptedGeneration`
- `acceptedManifestDigest`
- `acceptedAt`

Policy proposal:

- Lower generation: reject.
- Same generation and same digest: idempotent.
- Same generation and different digest: reject.
- Higher generation: accept only after all verification succeeds.
- Missing, corrupt, or unverifiable anti-rollback state on a provisioned
  system: fail closed.
- Never silently fall back to an ordinary file or registry value as the
  authority.
- Manifest/state updates must not leave an accepted manifest paired with an
  older generation state after a crash.

A file plus ACL and atomic replacement is not an independent monotonic
authority. If backup/restore can roll back both trust material and state,
rollback remains possible.

## 4. Freshness, clock, and root lifecycle

The following remain policy proposals requiring explicit approval:

- Maximum manifest lifetime: 7 days.
- Reject expired manifests and implausibly future `issuedAt` values.
- Fail closed for Production when trusted time is unavailable or cannot be
  established.
- Root rotation must be authorized by the currently pinned root or by a
  controlled out-of-band bootstrap/recovery process.
- Root private key should remain offline or in a separately protected signing
  environment.
- Root compromise requires a documented out-of-band recovery procedure.

A signed `approvedAt` or `issuedAt` claim is not itself a trusted timestamp.

## 5. Windows anti-rollback feasibility findings

The Windows feasibility audit found:

- Dedicated DACLs and a separate service identity can isolate state from
  unprivileged users and a less-privileged worker, but do not by themselves
  establish protection from local Administrator or SYSTEM.
- Atomic replacement can reduce partial-write exposure but does not prevent
  coordinated backup/restore rollback or prove durable monotonicity.
- A Windows service process using `DateTimeOffset.UtcNow` does not thereby
  obtain trusted time.
- TPM-backed monotonic state and an external monotonic witness are possible
  architecture choices, but neither has been provisioned or verified.
- Failure cases requiring design include coordinated restore, power loss
  during state transition, concurrent writers, clock rollback, TPM loss or
  corruption, and local Administrator/SYSTEM.

Conclusion: **ANTI-ROLLBACK NOT PROVEN** by filesystem ACLs, atomic replacement,
or ordinary system time alone.

## 6. Machine 2 TPM/TBS read-only audit evidence

The following observations were supplied from read-only PowerShell audits on
Machine 2 on 2026-12-26:

### TPM device status

- `Get-Tpm`: `TpmPresent=True`, `TpmReady=True`,
  `TpmEnabled=True`, `TpmActivated=True`, `TpmOwned=True`.
- Manufacturer: `INTC` (Intel).
- Manufacturer version: `600.7.42.2235`.
- `Win32_Tpm.SpecVersion`: `2.0, 0, 1.38`.
- `TpmTool.exe getdeviceinformation`: TPM 2.0, initialized, ready for
  storage and attestation, capable for attestation, no clear required for
  recovery, lockout false, lockout counter 0.
- TPM supported feature query returned only `key attestation`.
- `tpm2_getcap.exe`, `tpm2_nvreadpublic.exe`, and
  `tpm2_getrandom.exe` were not found.
- Windows `TpmTool.exe` help exposed device information, log collection,
  driver tracing, optional commands, and PCR operations; no NV inspection
  command was exposed.

### TBS service, DLL, and exports

- `C:\Windows\System32\tbs.dll` exists; file version
  `10.0.26100.9818`, size 128424 bytes.
- The `TBS` service query returned no service; the corresponding service
  registry key was not found. This does not establish that the Windows TBS
  API is unavailable.
- Windows SDK `tbs.h` was not found in the inspected SDK include path.
- TSS libraries were not found in the inspected directories.
- Export inspection using Windows Loader API (LoadLibrary/GetProcAddress;
  no TBS function was invoked) reported:
  - `Tbsi_GetDeviceInfo`: PRESENT
  - `TbsCreateContext`: ABSENT
  - `TbsSubmit_Command`: ABSENT
  - `Tbsip_Submit_Command`: PRESENT
  - `Tbsip_Cancel_Commands`: PRESENT
  - `Tbsip_Context_Close`: PRESENT

These exports establish only that the named exports were found in the loaded
DLL. They do not establish that a TBS context can be created, that a TPM
command can be submitted successfully, or that NV public areas/counters are
available. In particular, `Tbsip_Context_Create` has **not yet been checked
or invoked**. No TPM command, NV read, NV definition, NV write, NV increment,
or NV undefine operation has been performed.

### Historical evidence assessment at P5.9.15 (superseded by Section 10)

| Capability | Evidence status |
|---|---|
| TPM 2.0 present and ready | Confirmed |
| TPM attestation capability | Confirmed |
| TBS DLL present | Confirmed |
| Selected TBS submission/close exports | Confirmed |
| TBS context creation | Not verified |
| TBS command submission | Not tested |
| TPM NV public-area enumeration | Not tested |
| Suitable TPM NV counter support | Not verified |
| NV authorization and access policy | Not verified |
| Counter persistence/recovery semantics | Not verified |
| Resistance to local Administrator/SYSTEM | Not established |
| Anti-rollback authority | Not selected |

The absence of `TbsCreateContext` does not prove the `Tbsip_*` interface
cannot be used. The next read-only feasibility step must first verify the
exact context-creation export and the documented Windows TBS ABI before any
command-submission probe is considered.

## 7. Decision record and open approvals

The following are proposed, not approved:

- Separate offline/protected root key from approval signing keys.
- Ed25519, canonical JSON, and explicit domain separation for the manifest.
- Monotonic generation with same-generation/different-digest rejection.
- Maximum manifest TTL of 7 days.
- Fail closed when trusted time is unavailable.
- Independently protected anti-rollback state; file/registry alone is
  insufficient.
- Root rotation through current-root authorization or out-of-band bootstrap.
- Explicitly define whether local Administrator and SYSTEM are in the threat
  model.

Anti-rollback authority remains undecided between TPM-backed monotonic state,
an external monotonic witness, or a combined design. TPM should not be selected
solely because TPM 2.0 is present and ready.

## 8. Next checkpoint recorded at P5.9.15 (superseded by Section 10)

**P5.9.16 — TBS context-creation ABI audit (read-only).**

Verify whether `Tbsip_Context_Create` (or the documented equivalent for this
Windows TBS ABI) is exported and establish its signature/structure from an
authoritative Windows SDK/API definition. Do not invoke command submission
until the context API and ABI are verified. If a context is later tested, use
only a non-mutating TPM capability query; do not define, write, increment, or
undefine NV indices.

## 9. Production status

**Production remains LOCKED.** No production trust root, trust-store
manifest, anti-rollback state, trusted clock, TPM NV counter, external
witness, production approval, or production execution composition is present
or proven by these audits.


## 10. Addendum — P5.9.16 through P5.9.22

Date: 2026-12-26

Status: read-only TPM/TBS verification plus design proposal. The probes below
did not define, write, increment, lock, undefine, or clear an NV index. The
provisioning contract is not approved or implemented.

### 10.1 TBS context and command-path evidence

Machine 2 completed the following read-only checks:

| Checkpoint | Operation | Result |
|---|---|---|
| P5.9.16 | DLL export lookup | `Tbsi_Context_Create`, `Tbsi_GetDeviceInfo`, `Tbsip_Submit_Command`, and `Tbsip_Context_Close` PRESENT |
| P5.9.17 | Create TPM 2.0 TBS context and close it | Create `0x00000000`; close `0x00000000` |
| P5.9.18 | `TPM2_GetCapability(TPM_CAP_TPM_PROPERTIES)` | TBS and TPM response codes `0x00000000` |
| P5.9.19 | `TPM2_GetCapability(TPM_CAP_HANDLES)` for NV handles | 12 handles; `TPM_MORE_DATA=0` |
| P5.9.20 | `TPM2_NV_ReadPublic` on all 12 handles | 12 successes; 0 TPM/TBS errors; context closed successfully |

The P5.9.18 property response reported:

| Property | Value | Correct interpretation |
|---|---:|---|
| `TPM_PT_NV_COUNTERS_MAX` | 128 | Maximum number of NV indexes permitted to have `TPM_NT_COUNTER`; not free slots |
| `TPM_PT_NV_INDEX_MAX` | 2048 bytes | Maximum data area size of one NV index |
| `TPM_PT_NV_BUFFER_MAX` | 2048 bytes | Maximum data size in one NV read/write/extend/certify command |

**Important correction:** the observed value 128 is a maximum, not an available-capacity count. TCG defines separate variable properties `TPM_PT_NV_COUNTERS` (currently defined counter indexes) and `TPM_PT_NV_COUNTERS_AVAIL` (an estimate for additional counters specifically having `TPMA_NV_ORDERLY=SET`). Neither variable property was queried in P5.9.18. `TPM_PT_NV_COUNTERS_AVAIL` must not be used to infer space for a proposed non-orderly counter. The value is an estimate and may become invalid after NV allocation changes.

### 10.2 Complete NV inventory and decoded metadata

The 12 handles returned by the complete P5.9.19 inventory were:

`0x01410001`, `0x01410002`, `0x01410003`, `0x01800100`,
`0x01810008`, `0x01820002`, `0x01880001`, `0x01880011`,
`0x01C00002`, `0x01C0000A`, `0x01C00016`, `0x01C00100`.

P5.9.20 read the public metadata for every handle. The exact values and
TPMA_NV interpretation are:

| Handle | nameAlg | ATTR | NV type | Decoded attributes | authPolicy | dataSize |
|---|---:|---:|---|---|---|---:|
| `0x01410001` | `0x000B` | `0x26040014` | COUNTER | AUTHREAD, AUTHWRITE, NO_DA, ORDERLY, WRITTEN | empty | 8 |
| `0x01410002` | `0x000B` | `0x22040014` | COUNTER | AUTHREAD, AUTHWRITE, NO_DA, WRITTEN | empty | 8 |
| `0x01410003` | `0x000B` | `0x22040014` | COUNTER | AUTHREAD, AUTHWRITE, NO_DA, WRITTEN | empty | 8 |
| `0x01800100` | `0x000B` | `0x22020002` | ORDINARY | OWNERREAD, OWNERWRITE, NO_DA, WRITTEN | empty | 8 |
| `0x01810008` | `0x000B` | `0x22060014` | COUNTER | OWNERREAD, AUTHREAD, AUTHWRITE, NO_DA, WRITTEN | empty | 8 |
| `0x01820002` | `0x000B` | `0x22040004` | ORDINARY | AUTHREAD, AUTHWRITE, NO_DA, WRITTEN | empty | 8 |
| `0x01880001` | `0x000B` | `0x20061028` | BITS | OWNERREAD, AUTHREAD, POLICYWRITE, WRITEALL, WRITTEN | 32 bytes | 8 |
| `0x01880011` | `0x000B` | `0x20060006` | ORDINARY | OWNERREAD, AUTHREAD, OWNERWRITE, AUTHWRITE, WRITTEN | empty | 32 |
| `0x01C00002` | `0x000C` | `0x62070408` | ORDINARY | PPREAD, OWNERREAD, AUTHREAD, POLICYWRITE, POLICY_DELETE, NO_DA, WRITTEN, PLATFORMCREATE | empty | 896 |
| `0x01C0000A` | `0x000C` | `0x62070408` | ORDINARY | PPREAD, OWNERREAD, AUTHREAD, POLICYWRITE, POLICY_DELETE, NO_DA, WRITTEN, PLATFORMCREATE | empty | 693 |
| `0x01C00016` | `0x000C` | `0x62070408` | ORDINARY | PPREAD, OWNERREAD, AUTHREAD, POLICYWRITE, POLICY_DELETE, NO_DA, WRITTEN, PLATFORMCREATE | empty | 724 |
| `0x01C00100` | `0x000C` | `0x62070408` | ORDINARY | PPREAD, OWNERREAD, AUTHREAD, POLICYWRITE, POLICY_DELETE, NO_DA, WRITTEN, PLATFORMCREATE | empty | 1978 |

Algorithm identifiers observed: `0x000B = SHA-256`; `0x000C = SHA-384`.
The inventory contains four counter indexes, one bit-field index, and seven
ordinary indexes. One of the four counters has ORDERLY set; three have it
clear.

**Correction to the interim P5.9.21 prose:** `0x01800100` has
`TPMA_NV_OWNERREAD` set (`0x00020000`) as well as OWNERWRITE. It does not
have "no read bit". This addendum's decoded table supersedes the earlier
interim summary. The original metadata output itself is unchanged.

Interpretation boundaries:

- AUTHREAD/AUTHWRITE authorize read/write using the NV index `authValue`;
  OWNERREAD/OWNERWRITE and PPREAD/PPWRITE refer to hierarchy authorization.
- POLICYREAD/POLICYWRITE require the index `authPolicy`.
- PLATFORMCREATE means the index is undefined using Platform Authorization,
  not Owner Authorization. POLICY_DELETE requires a satisfiable policy for
  `TPM2_NV_UndefineSpaceSpecial`.
- NO_DA means authorization failures for that index do not affect TPM
  dictionary-attack logic and its authorization is not blocked by TPM
  Lockout mode.
- WRITTEN is dynamic state; it is not a provisioning-template permission.
- Metadata does not disclose the NV data contents, authorization values,
  ownership, business purpose, or whether an index can be safely reused.

### 10.3 Proposed provisioning contract

Contract identifier: `MNL-TPM-NV-MONOTONIC-WITNESS-v1`

Purpose: provide a TPM-resident monotonic witness for accepted trust-store
manifest transitions. It does not replace manifest signature verification,
trust-store digest validation, trusted time, root-key management, or external
recovery authority.

#### Candidate public-area template

The following is a design candidate only; it is not an approved template and
must not be passed to `TPM2_NV_DefineSpace` yet.

| Field | Candidate | Status / rationale |
|---|---|---|
| NV handle | One explicitly reserved handle, distinct from all 12 inventoried handles | TBD; never auto-select or reuse an existing index |
| `nameAlg` | SHA-256 (`0x000B`) | Proposed |
| `dataSize` | 8 bytes | Required by TPM_NT_COUNTER semantics |
| `TPM_NT` | `TPM_NT_COUNTER` (`0x1`, encoded in bits 7:4) | Proposed |
| `TPMA_NV_ORDERLY` | CLEAR | Recommended for synchronous NV persistence after each successful increment |
| Read authorization | `TPMA_NV_AUTHREAD` | Candidate; requires the index authValue |
| Increment authorization | `TPMA_NV_AUTHWRITE` | Candidate; requires the index authValue |
| `TPMA_NV_NO_DA` | Undecided | If selected, require a high-entropy secret and explicitly accept the loss of DA accounting for this index |
| `TPMA_NV_POLICY_DELETE` | Undecided | A deletion policy can prevent hierarchy-only deletion, but an unsatisfiable/empty policy can make deletion impossible |
| `TPMA_NV_PLATFORMCREATE` | Determined by the selected defining hierarchy | Owner vs Platform hierarchy remains undecided |
| `authPolicy` | Empty for AUTHREAD/AUTHWRITE candidate; non-empty only if a policy design is approved | TBD |
| `authValue` | Random high-entropy secret, never committed or logged | Custody and use by the Windows service remain unresolved |

At definition, the TPM requires `WRITELOCKED`, `READLOCKED`, and
`WRITTEN` to be CLEAR in the supplied attributes. The TPM sets WRITTEN after
the first successful counter initialization/increment.

The proposed ORDERLY=CLEAR choice favors a one-command/one-durable-increment
model: TCG specifies that with ORDERLY clear the NV update is required to be
persistent after the update command completes successfully. An ORDERLY counter
uses hybrid RAM/NV behavior and may advance by an implementation-defined
threshold during recovery after an abnormal shutdown. That remains monotonic,
but it can produce a forward jump rather than an exact one-step count. The
choice must be weighed against NV write endurance, write-recovery limits, and
the expected manifest-update frequency.

#### Counter identity and deletion/redefinition

The NV Name is derived from the NV public area. The handle, nameAlg, attributes,
authPolicy, and dataSize therefore form part of the stable identity contract.
The exact public area must be pinned and verified on every startup.

The TPM Library architecture specification describes counter behavior that
prevents deleting and redefining a counter with the same Name from restoring a
lower value: the first increment of a new/unwritten counter is initialized
above the prior high-water mark for that Name. This is a TPM-defined property,
not a result empirically tested on this Machine 2.

Consequently:

- Never change the public-area template or silently choose a new handle.
- Never auto-define a replacement if the expected handle is missing.
- If the handle exists with a different Name or attributes, fail closed.
- If the expected index is deleted, do not treat the absence as a fresh
  bootstrap. Any recovery/redefinition requires explicit, independently
  authorized recovery and verification of the same Name.
- TPM Clear, replacement, firmware change, or state loss is a recovery event;
  do not assume the previous monotonic history survives it.

#### Authorization and secret custody

A Windows service account SID is not itself a TPM NV authorization value.
The service identity, Windows ACL, TPM hierarchy authorization, and NV
index authValue/policy are separate controls.

The authValue must not be stored in source, ordinary configuration, command
arguments, logs, or an ACL-protected file treated as sufficient against local
Administrator/SYSTEM. A TPM-sealed secret, policy-bound authorization, or
independent authorization service are candidate custody approaches. Selection
requires a threat-model decision and an implementation-specific review.
Failure to retrieve/authorize the secret must fail closed; no weaker
authorization fallback is permitted.

#### State-transition protocol candidate

The TPM counter tracks a local anti-rollback state sequence, not the numeric
manifest generation itself. This avoids requiring one TPM increment for every
skipped manifest generation.

For each trust-store manifest transition:

1. Validate the manifest schema, pinned-root signature, trusted-time
   conditions, trust-store digest, approval grants, and generation rules.
2. Read the NV counter and the durable local accepted-state sequence/digest.
   Require an exact match between the TPM counter and the durable sequence.
3. Treat same generation + same manifest digest as idempotent. Reject lower
   generations and same-generation/different-digest manifests.
4. Stage the fully validated new manifest/trust store and durably flush the
   candidate before changing the TPM counter.
5. Execute exactly one authorized `TPM2_NV_Increment`; read back and require
   the counter to equal the prior value plus one.
6. Atomically commit the new manifest/trust-store state, its digest, and the
   matching incremented sequence. Accept the new state only after durable
   commit.
7. At startup, fail closed if TPM and durable state disagree, the handle or
   Name differs, the TPM is unavailable, or the counter cannot be authorized.

A crash after increment but before the durable state commit leaves the TPM
ahead of local state. The default recovery behavior is fail closed; do not
decrement, recreate with a new Name, or fall back to a file/registry counter.
A separately approved recovery procedure must reconcile the pending transition
using signed evidence and independent authorization.

This protocol can detect rollback of the local accepted-state file when the
TPM counter remains intact. It does not by itself prevent an attacker from
advancing the counter to cause denial of service, stealing the authorization
secret, clearing/replacing the TPM, or compromising the process that verifies
and accepts trust material.

### 10.4 Decisions requiring explicit approval

| ID | Decision | Candidate / question |
|---|---|---|
| NVC-01 | Anti-rollback authority | TPM-only, external monotonic witness, or combined design |
| NVC-02 | Threat model | Are local Administrator and SYSTEM in scope as active attackers? |
| NVC-03 | NV handle and identity | Approve a fixed dedicated handle and immutable public-area Name |
| NVC-04 | Defining hierarchy | Owner Authorization or Platform Authorization |
| NVC-05 | Increment/read authorization | AUTHREAD/AUTHWRITE with authValue, or policy-based authorization |
| NVC-06 | Secret custody | TPM-sealed secret, PCR-bound policy, or independent authorization service |
| NVC-07 | Dictionary-attack behavior | Set or clear NO_DA, with explicit availability/security trade-off |
| NVC-08 | Deletion protection | POLICY_DELETE policy vs hierarchy-controlled deletion plus same-Name counter semantics |
| NVC-09 | Persistence semantics | Approve ORDERLY=CLEAR, subject to endurance/rate-limit evidence |
| NVC-10 | TPM identity and recovery | How to bind the witness to this TPM and handle Clear/replacement/firmware recovery |
| NVC-11 | Crash recovery | Approve fail-closed reconciliation for increment/commit interruption |
| NVC-12 | External witness fallback | Whether an independent witness is mandatory for Administrator/SYSTEM resistance |

None of NVC-01 through NVC-12 is approved by this design document. No index
handle, authValue, hierarchy, policy, or recovery authority has been selected.

### 10.5 Next checkpoint

**P5.9.23 — additional read-only TPM property audit.**

Query the distinct properties:

- `TPM_PT_NV_COUNTERS`: actual number of defined counter indexes, for
  cross-check against the four metadata classifications.
- `TPM_PT_NV_COUNTERS_AVAIL`: estimate for additional ORDERLY counters only;
  do not apply it to the proposed ORDERLY=CLEAR template.
- `TPM_PT_NV_WRITE_RECOVERY`: approximate interval before another NV
  modifying command is accepted.
- `TPM_PT_ORDERLY_COUNT`: implementation's orderly-counter threshold.

This remains a `TPM2_GetCapability` read-only query. It does not define,
read, write, increment, or undefine an NV index. No provisioning follows
automatically.

### 10.6 Production status

**Production remains LOCKED.** P5.9.16–P5.9.21 establish read-only API and
metadata evidence only. P5.9.22 is a proposal, not an approval or
implementation. No MysticOS NV index, authorization secret, TPM-backed
anti-rollback state, trusted clock, external witness, production trust root,
or Production execution authority has been provisioned or proven.

### 10.7 Normative references

- TCG, *Trusted Platform Module 2.0 Library Part 2: Structures*, Version 185,
  March 12, 2026:
  https://trustedcomputinggroup.org/wp-content/uploads/Trusted-Platform-Module-2.0-Library-Part-2-Structures_Version-185_pub.pdf
- TCG, *Trusted Platform Module 2.0 Library Part 2: Structures*, Version 184,
  March 20, 2025, TPMA_NV bit definitions and authorization semantics:
  https://medias.cdn.trustedcomputinggroup.org/production/Trusted_Platform_Module_2_0_Library_Part_2_Version_184_pub_68b456958d.pdf
- TCG, *Trusted Platform Module Library Part 1: Architecture*, Revision
  1.83, January 25, 2024, NV counter monotonicity, deletion/redefinition,
  and ORDERLY-counter behavior:
  https://trustedcomputinggroup.org/wp-content/uploads/TPM-2.0-1.83-Part-1-Architecture.pdf


### 10.8 P5.9.23 — variable-property query correction

Machine 2 returned:

- TBS context creation: `0x00000000`
- `TPM_PT_ORDERLY_COUNT`: `0x000000FF` (255)
- Variable-property query: `TPM_MORE_DATA=0`, but none of the three requested properties appeared in the returned list.
- TBS context close: `0x00000000`

**The variable-property query was malformed at the property-selector level; its empty result is not evidence that the TPM lacks these properties.** The probe used `0x2000000A`, `0x2000000B`, and `0x20000012`. In the TCG TPM 2.0 property namespace, `PT_VAR = PT_GROUP * 2 = 0x00000200`, so the correct selectors are:

| Property | Correct selector |
|---|---:|
| `TPM_PT_NV_COUNTERS` | `0x0000020A` |
| `TPM_PT_NV_COUNTERS_AVAIL` | `0x0000020B` |
| `TPM_PT_NV_WRITE_RECOVERY` | `0x00000212` |

The contiguous property range begins at `0x0000020A`; a corrected query should request the range beginning at `0x0000020A` with propertyCount 9, then identify the three named tags from the returned tagged-property list. Until that corrected query succeeds, their values remain **NOT VERIFIED**.

The returned `TPM_PT_ORDERLY_COUNT=255` is the `MAX_ORDERLY_COUNT` modulus-minus-one value for orderly NV counters. Since 255 = 2^8 - 1, an orderly counter's low-order 8 bits reaching 0xFF means an NV write occurs on the next increment. This applies only to an NV counter with `TPMA_NV_ORDERLY=SET`; it does not describe the synchronous persistence behavior proposed for an `ORDERLY=CLEAR` counter.

**P5.9.23 status:** partial. The fixed property query succeeded. The variable property query must be repeated with the corrected selectors. No TPM NV mutation occurred.


### 10.9 P5.9.23-R1 — corrected variable-property audit

Machine 2 repeated the read-only `TPM2_GetCapability(TPM_CAP_TPM_PROPERTIES)`
query with corrected PT_VAR selectors. The command and response both succeeded:

- TBS context creation: `0x00000000`
- TBS command submission: `0x00000000`
- TPM response code: `0x00000000`
- `TPM_MORE_DATA=1`; all nine requested property tags were returned.
- TBS context close: `0x00000000`

Observed properties:

| Property | Selector | Observed value | Interpretation |
|---|---:|---:|---|
| `TPM_PT_NV_COUNTERS` | `0x0000020A` | 4 | Number of currently defined NV indexes with `TPM_NT_COUNTER`; matches the four counter handles in the NV_ReadPublic inventory |
| `TPM_PT_NV_COUNTERS_AVAIL` | `0x0000020B` | 3 | Estimated number of additional indexes definable as counters with `TPMA_NV_ORDERLY=SET`; not capacity for an `ORDERLY=CLEAR` counter |
| `TPM_PT_ALGORITHM_SET` | `0x0000020C` | 0 | Algorithm-set selector reported by this TPM |
| `TPM_PT_LOADED_CURVES` | `0x0000020D` | 4 | Four ECC curves currently loaded |
| `TPM_PT_LOCKOUT_COUNTER` | `0x0000020E` | 0 | Current dictionary-attack failed-try count |
| `TPM_PT_MAX_AUTH_FAIL` | `0x0000020F` | 32 | Authorization failures before DA lockout is invoked |
| `TPM_PT_LOCKOUT_INTERVAL` | `0x00000210` | 7200 seconds | Lockout counter decrement interval |
| `TPM_PT_LOCKOUT_RECOVERY` | `0x00000211` | 86400 seconds | Delay after lockoutAuth failure before another lockoutAuth attempt |
| `TPM_PT_NV_WRITE_RECOVERY` | `0x00000212` | 0 milliseconds | No NV-modification recovery delay reported in this sample |

The TPM specification defines `TPM_PT_NV_COUNTERS_AVAIL` as an estimate for
additional counters with ORDERLY set. The estimate may be invalidated by an
NV-allocation-changing command and is not a general free-counter count.
Because the candidate in Section 10.3 uses ORDERLY clear, the value 3 does
not establish whether that candidate can be defined.

The four counters inventoried in Section 10.2 comprise exactly one
ORDERLY counter (`0x01410001`) and three counters with ORDERLY clear.
The returned count of four therefore independently matches the public-area
inventory.

`TPM_PT_NV_WRITE_RECOVERY=0` means the TPM reported a zero-millisecond
wait before another NV-modifying command at the time of this query. The
property is an approximation that may increase or decrease over time. It
does not establish unlimited write throughput, NV endurance, absence of
vendor-specific limits, or power-failure durability.

The fixed property `TPM_PT_ORDERLY_COUNT=255` is the modulus-minus-one
threshold for an orderly counter. Since 255 is `2^8 - 1`, the next increment
after its low-order eight bits equal `0xFF` causes an NV write. This is
specific to ORDERLY counters and is not evidence of a current counter value;
no counter contents were read.

`TPM_MORE_DATA=1` indicates additional properties exist beyond the returned
range; it does not invalidate the nine requested property values. The
P5.9.23-R1 query covered the complete requested range from `0x20A` through
`0x212`.

**P5.9.23 status: PASS for the requested read-only properties.** The
previous P5.9.23 partial result remains documented as the malformed-selector
attempt; P5.9.23-R1 supersedes it for these values. No NV allocation or
mutation occurred.

### 10.10 P5.9.24 — feasibility conclusion and decision gate

Machine 2 now has read-only evidence that:

- TBS context creation, command submission, and close work.
- Four NV counter indexes are defined; one is ORDERLY and three are not.
- The TPM advertises a maximum of 128 counter indexes.
- It estimates three additional ORDERLY counters, but exposes no equivalent
  availability property for ORDERLY-clear counters.
- The current NV write recovery property is zero milliseconds, but this is
  an approximation and not an endurance guarantee.
- The proposed dedicated ORDERLY-clear counter remains **not proven
  allocatable**. Its DefineSpace success, authorization, endurance behavior,
  failure recovery, and attack resistance have not been tested.

Do not infer 124 free counter slots from `TPM_PT_NV_COUNTERS_MAX=128`
minus the four existing counters. The maximum is a ceiling; actual
allocatability depends on NV storage resources, implementation limits,
authorization hierarchy, and the requested public area. Do not infer that
the three estimated ORDERLY slots can be repurposed for ORDERLY-clear use.

**Decision gate:** P5.9.24 does not authorize provisioning. Before any TPM
mutation, the owner must explicitly approve at least NVC-01 through NVC-12,
the threat model (especially Administrator/SYSTEM), the final handle and
public-area template, hierarchy, authValue/policy custody, and recovery
procedure. A separate explicit authorization is required for any
DefineSpace/Increment/Undefine/Clear command probe.

### 10.11 Production status

**Production remains LOCKED.** P5.9.23-R1 completes the requested read-only
property checks. P5.9.24 records a feasibility conclusion and approval gate
only. No MysticOS NV index has been provisioned and no TPM state has been
modified.


### 10.12 P5.9.25 — threat-model and architecture decisions

Decision source: explicit owner decision in the conversation on 2026-12-26.

**Accepted decisions:**

| Decision ID | Decision | Status |
|---|---|---|
| NVC-01 | Select a local TPM-backed monotonic witness as the anti-rollback authority for the current MysticOS scope | ACCEPTED — architecture direction only |
| NVC-02 | Local Administrator and SYSTEM on Machine 2 are trusted platform authorities, not active adversaries in the current threat model | ACCEPTED |
| NVC-12 | Do not add an external monotonic witness or external-witness fallback to the current scope | ACCEPTED — explicitly out of scope |

The architecture direction is therefore **local / TPM-only**. Do not continue evaluating, designing, or implementing an external witness as part of this workstream unless the owner explicitly reopens the scope.

#### Threat-model boundary

The current anti-rollback mechanism is intended to detect rollback or tampering by actors below the trusted local platform boundary, including ordinary unprivileged local users and a less-privileged worker/process that does not possess the TPM NV authorization material or the authority to alter the trusted service configuration.

Local Administrator and SYSTEM are trusted operators/platform principals for this scope. The design does not claim resistance to their deliberate actions, including changing service binaries/configuration, acquiring process secrets, changing local security policy, clearing or reinitializing the TPM, deleting/replacing the NV index through sufficiently privileged recovery paths, restoring the machine from privileged backups, or replacing the hardware.

This is a deliberate threat-model boundary, not a technical claim that TPM NV state is inaccessible to Administrator/SYSTEM. Any such privileged maintenance, TPM clear/replacement, motherboard replacement, or loss of TPM state is a controlled platform-recovery event. The application must fail closed when the expected TPM identity, NV handle/Name, counter, or local accepted-state sequence cannot be reconciled. There is no automatic rebootstrap and no file/registry fallback.

#### Scope consequences

- Keep the anti-rollback authority local to the Machine 2 TPM.
- Do not add an external witness, cloud dependency, remote monotonic service, or network fallback.
- Continue to require a dedicated NV counter that is not one of the 12 existing NV indexes.
- Preserve the proposed `ORDERLY=CLEAR` candidate pending confirmation of allocatability, NV endurance, authorization, and crash-recovery behavior.
- Treat the TPM NV counter as a monotonic witness for the accepted local state sequence; it does not replace signed manifest verification, pinned-root verification, trusted-time policy, or trust-store digest validation.
- Local Administrator/SYSTEM compromise is outside this assurance claim. Operational controls for privileged changes remain platform-administration responsibilities.
- No provision, DefineSpace, Increment, Write, Undefine, TPM Clear, ACL change, service install, or production unlock is authorized by this architecture decision alone.

#### Remaining decisions

NVC-03 through NVC-11 remain open and require explicit disposition before any TPM provisioning:
fixed dedicated handle and immutable public-area identity; defining hierarchy; increment/read authorization model; authValue custody; NO_DA; deletion protection; ORDERLY persistence choice; TPM identity/recovery; and fail-closed crash reconciliation.

NVC-01, NVC-02, and NVC-12 are closed only at the architecture/threat-model level. The dedicated NV public-area template and all provisioning details remain unapproved.

### 10.13 P5.9.26 — next bounded checkpoint

Proceed with a design-only resolution of NVC-03 through NVC-11 for the local/TPM-only threat model. Produce one minimal provisioning decision sheet with explicit proposed defaults, rationale, operational consequences, and unresolved items. Do not execute or generate a TPM mutation script in that checkpoint. Do not revisit external-witness architecture.

### 10.14 Production status

**Production remains LOCKED.** The accepted local/TPM-only threat-model decision narrows the architecture but does not provision or authorize a TPM NV index, authValue, service identity, ACL, trusted time source, trust root, or Production execution capability.


### 10.15 P5.9.26 — bounded local TPM-only provisioning decision sheet

Date: 2026-12-26

Status: **proposal for owner approval only**. The following defaults are
recommendations for the accepted local/TPM-only threat model. They do not
authorize TPM provisioning or any TPM-mutating command. External witness
architecture remains out of scope.

#### NVC-03 — fixed NV handle and public-area identity

**Proposed fixed handle: `0x01B54D4C`.**

- This is within the TCG Owner-assigned unassigned NV range
  `0x01800000–0x01BFFFFF`. TCG describes this range as Owner-assigned and
  gives OS/application-specific usage as an example.
- It is not a globally allocated TCG handle. The local owner is responsible
  for reserving it for Mystic Number Lab.
- The P5.9.19 inventory did not report this handle among the 12 existing NV
  indexes. Re-check the complete NV handle inventory immediately before any
  DefineSpace attempt.
- If the handle is occupied, do not select another handle automatically.
  Stop and obtain a new explicit handle decision.
- Pin the exact returned NV Name and the complete public area (handle,
  nameAlg, attributes, authPolicy, dataSize). A changed Name or public area
  is a hard failure.

The TCG registry states that the TPM does not enforce the conventional
sub-range allocation; the handle range is an ownership convention and
requires local namespace management.

#### NVC-04 — defining hierarchy

**Proposed: Owner hierarchy (`TPM_RH_OWNER`), with
`TPMA_NV_PLATFORMCREATE=CLEAR`.**

Rationale: the proposed handle is in the Owner-assigned range, intended for
OS/application use. Keep Platform hierarchy authorization out of the
runtime path.

Provisioning must be performed by a trusted local operator using the
Owner hierarchy authorization. The application service must never receive
or persist Owner hierarchy authorization. Runtime service authorization is
limited to the dedicated NV index authValue.

Precondition: the Owner hierarchy authorization path must be verified and
controlled before provisioning. If it is unavailable or cannot be protected,
stop. Do not switch automatically to Platform hierarchy or mutate hierarchy
authorization as a workaround.

#### NVC-05 — runtime read/increment authorization

**Proposed: `TPMA_NV_AUTHREAD | TPMA_NV_AUTHWRITE`, empty
`authPolicy`, and a separate non-empty NV index authValue.**

- AUTHREAD permits an authorized runtime read.
- AUTHWRITE permits USER-role authorization for `TPM2_NV_Increment`.
- The counter type itself rejects `TPM2_NV_Write`; the runtime contract must
  expose only read and increment operations.
- Do not set OWNERREAD, OWNERWRITE, PPREAD, PPWRITE, POLICYREAD, or
  POLICYWRITE for the runtime service.
- Do not give the worker process the index authValue or direct TPM increment
  capability. Keep TPM access behind the trusted service boundary.
- Use a session authorization implementation reviewed for the local TBS
  command path; never put the authValue in logs, command arguments, or
  diagnostics.

One authValue authorizes both the intended read and increment role. The
service must enforce the higher-level rule that it increments only once for
each newly accepted manifest transition.

#### NVC-06 — authValue generation and custody

**Proposed: 32 random bytes from the Windows CSPRNG; protected at rest using
DPAPI CurrentUser under a dedicated MNL service identity.**

- Generate the secret during the separately authorized provisioning
  operation. Do not derive it from a password, machine name, TPM serial,
  source constant, or manifest.
- Persist only the DPAPI-protected blob. Restrict its file DACL to the
  dedicated service identity and trusted platform administrators.
- Load/decrypt only inside the MNL service process; keep the worker under a
  different, less-privileged identity with no read access to the blob.
- Do not use a shared worker identity or LocalSystem as the default service
  identity. Confirm that the dedicated service profile is stable and
  available for DPAPI CurrentUser before implementation.
- Do not export the plaintext secret to configuration, environment
  variables, command lines, logs, crash reports, or repository files.
- If the profile, protected blob, or authorization value is lost or cannot
  be decrypted, fail closed. Do not reset the index or substitute an empty
  authValue.

DPAPI CurrentUser is a local OS custody mechanism, not a protection boundary
against Local Administrator/SYSTEM; those principals are explicitly trusted
in the accepted threat model.

#### NVC-07 — dictionary-attack behavior

**Proposed: set `TPMA_NV_NO_DA` with the 32-byte random authValue.**

TCG defines NO_DA=SET to mean authorization failures for this index do not
affect dictionary-attack logic and the index remains authorizable while TPM
Lockout is active. This avoids an accidental or repeated index-auth failure
causing global TPM DA lockout and denying access to unrelated TPM operations.

Trade-off: the TPM does not rate-limit guesses for this index through DA
logic. The recommendation relies on a uniformly random 256-bit authValue,
strict protection of the value, and no direct worker access. Do not use a
human-memorable password or lower-entropy secret with NO_DA set.

The current Machine 2 audit reported `MAX_AUTH_FAIL=32`,
`LOCKOUT_INTERVAL=7200` seconds, and `LOCKOUT_RECOVERY=86400` seconds.
These TPM-wide properties do not change the NO_DA semantics.

#### NVC-08 — deletion protection

**Proposed: `TPMA_NV_POLICY_DELETE=CLEAR`; keep Owner authorization separate
from runtime index authorization.**

With POLICY_DELETE clear, TCG specifies deletion through
`TPM2_NV_UndefineSpace()` with proper Owner or Platform authorization. The
runtime service receives only the NV index authValue, not Owner hierarchy
authorization, so possession of the runtime secret does not itself grant
the hierarchy authorization used for deletion.

Do not set POLICY_DELETE in this Owner-hierarchy candidate. POLICY_DELETE
requires the separate `TPM2_NV_UndefineSpaceSpecial()` policy path and
introduces additional policy/deletion mechanics that are not required for
the stated threat model. Privileged deletion by trusted local administrators
is explicitly outside the adversary model and must be treated as a controlled
recovery event.

#### NVC-09 — persistence and update frequency

**Proposed: `TPMA_NV_ORDERLY=CLEAR`.**

This makes a successful counter update synchronous with NV persistence
according to the TCG attribute definition. ORDERLY=SET would defer NV
persistence to orderly shutdown and introduce the documented recovery
jump behavior; that is less suitable for an exact per-transition witness.

Use exactly one `TPM2_NV_Increment` per accepted, new trust-store transition.
Do not increment for idempotent replay of the same generation and digest.
The manifest generation and TPM counter are separate values: the TPM counter
tracks accepted local transitions, not arbitrary generation gaps.

The observed `TPM_PT_NV_WRITE_RECOVERY=0` does not prove unlimited write
throughput or endurance. The TPM reported only three additional counter
indexes with ORDERLY=SET, not availability for this ORDERLY=CLEAR candidate.
The actual DefineSpace attempt is therefore the only practical allocation
test, and it requires a separate explicit authorization. On failure, stop;
do not retry with ORDERLY=SET or another template automatically.

#### NVC-10 — TPM identity and recovery

**Proposed local binding: pin the SHA-256 digest of the TPM Endorsement Key
public area (where it can be obtained and validated), together with the
exact NV Name/public area and the local TPM manufacturer/specification data
as diagnostic attributes.**

Manufacturer ID and firmware version alone are not cryptographic device
identity. The NV Name binds the specific NV public area but is not, by itself,
a unique TPM identity. The EK public-area digest is the proposed local
continuity anchor; availability and validation of the EK public area/certificate
must be checked in a separate read-only feasibility step before implementation.

On TPM Clear, TPM replacement, motherboard replacement, loss of the EK
identity, or a changed NV Name, fail closed. Do not create a new counter
automatically and do not silently rebind the existing trust store.

Recovery remains local and offline: require a trusted local operator plus
an offline-root-signed recovery statement binding the prior TPM identity,
new TPM EK public-area digest, current accepted manifest generation/digest,
and recovery reason. If the offline root authority or current accepted state
cannot be established, remain locked. This is not an external witness.

#### NVC-11 — crash consistency and reconciliation

**Proposed: durable pending-transition journal with TPM-counter-guided
roll-forward; fail closed on any state not covered by the exact transition.**

For each new manifest transition:

1. Validate the manifest, pinned-root signature, trusted time, trust-store
   digest, grants, and generation rules.
2. Read the TPM counter and committed local state; require exact agreement
   between TPM counter and committed local sequence.
3. Persist and flush a pending record containing previous sequence,
   target sequence (= previous + 1), previous accepted digest, new manifest
   generation/digest, new trust-store digest, and the validated candidate
   bytes or immutable reference to them.
4. Read the counter again before incrementing. If it equals the previous
   sequence, issue one authorized increment and read back. If it equals the
   target sequence, treat the increment as already completed and do not
   repeat it. Any other value is a hard mismatch.
5. Commit the new manifest/trust store and target sequence atomically and
   durably; then remove the pending record and flush the containing directory.
6. At startup, if a pending record exists, validate its integrity and all
   signed inputs again. If the counter is still at the previous sequence,
   the transition may proceed once after current policy checks. If the
   counter is at the target sequence, finish the exact pending commit
   without another increment. If the counter is below the previous value,
   above the target, or the pending record is missing/inconsistent, fail
   closed and require trusted local recovery.

This handles a process crash after the increment response but before local
commit without issuing a second increment. It does not make local storage
tamper-proof against Administrator/SYSTEM, who are outside the threat model.
A corrupt or ambiguous pending record is never guessed or discarded when
the TPM counter has already advanced.

#### 10.15.1 Candidate NV public-area template

The proposed template implied by NVC-03 through NVC-09 is:

| Field | Proposed value |
|---|---|
| NV handle | `0x01B54D4C` |
| Defining hierarchy | `TPM_RH_OWNER` |
| `nameAlg` | SHA-256 (`0x000B`) |
| `dataSize` | 8 bytes |
| `TPM_NT` | `TPM_NT_COUNTER` (`0x1`) |
| AUTHREAD | SET |
| AUTHWRITE | SET |
| NO_DA | SET |
| ORDERLY | CLEAR |
| POLICY_DELETE | CLEAR |
| PLATFORMCREATE | CLEAR |
| `authPolicy` | Empty |
| WRITTEN / WRITELOCKED / READLOCKED at definition | CLEAR |
| Other TPMA_NV bits | CLEAR |

Candidate `TPMA_NV` mask: **`0x02040014`**.

This public area is a proposed contract only. It is not yet approved, checked
against the live handle namespace immediately before provisioning, or proven
allocatable on Machine 2. The 32-byte authValue is supplied separately as the
NV index authorization value; it is not part of the public-area Name.

#### 10.15.2 Approval status

| Decision | Proposed default | Approval status |
|---|---|---|
| NVC-03 | Fixed Owner-range handle `0x01B54D4C` | APPROVED — DESIGN ONLY |
| NVC-04 | Owner hierarchy; PLATFORMCREATE clear | APPROVED — DESIGN ONLY |
| NVC-05 | AUTHREAD + AUTHWRITE; empty authPolicy | APPROVED — DESIGN ONLY |
| NVC-06 | 32-byte random authValue; DPAPI CurrentUser under dedicated MNL service identity | APPROVED — DESIGN ONLY |
| NVC-07 | NO_DA set | APPROVED — DESIGN ONLY |
| NVC-08 | POLICY_DELETE clear; hierarchy-only deletion | APPROVED — DESIGN ONLY |
| NVC-09 | ORDERLY clear; one increment per accepted transition | APPROVED — DESIGN ONLY |
| NVC-10 | Pin EK public-area digest plus NV Name; manual offline-root recovery | APPROVED — DESIGN ONLY |
| NVC-11 | Pending journal and exact counter-guided roll-forward | APPROVED — DESIGN ONLY |

NVC-01, NVC-02, and NVC-12 remain accepted at the architecture/threat-model
level only, as recorded in Section 10.12. NVC-03 through NVC-11 have not been
approved. No TPM mutation is authorized.

### 10.16 P5.9.27 — approval gate

The next step is owner review of the NVC-03 through NVC-11 defaults and the
candidate public-area mask `0x02040014`. If approved, the following work
remains separately gated: read-only EK identity feasibility, Owner hierarchy
authorization path review, a fresh handle collision check, and an explicit
one-time authorization for the DefineSpace provisioning operation.

Do not generate or execute a TPM mutation script before those gates are
resolved and explicit provisioning authorization is given.

### 10.17 Production status

**Production remains LOCKED.** P5.9.26 defines only proposed local TPM-only
defaults. No NV index, authValue, hierarchy authorization, EK identity pin,
service credential, DPAPI secret, or Production capability has been created.


### 10.18 P5.9.27 — owner approval of NVC defaults

Decision source: explicit owner approval on 2026-12-26.

The owner approved the full proposed default set for NVC-03 through NVC-11
in Section 10.15, including the candidate NV handle `0x01B54D4C`, Owner
hierarchy, AUTHREAD/AUTHWRITE authorization, authValue custody proposal,
NO_DA, deletion behavior, ORDERLY=CLEAR, EK identity/recovery binding, and
pending-transition reconciliation.

Approval status is **APPROVED — DESIGN ONLY**. The approval locks the
architecture/defaults for implementation planning; it is not authorization
to execute any TPM-mutating command or to provision a production counter.
The candidate handle must still pass a fresh collision check immediately
before provisioning. No authValue has been generated and no DPAPI material
has been created.

The following read-only pre-provision checks remain:
- Retrieve the EK public-key SHA-256 identity using the Windows
  `Get-TpmEndorsementKeyInfo -HashAlgorithm Sha256` cmdlet where available.
- Query `TPM_PT_PERMANENT` and report the `ownerAuthSet` indicator.
  This indicator records whether `TPM2_HierarchyChangeAuth` with
  `ownerAuth` has been executed since the last TPM Clear; it does **not**
  prove that the current Owner authorization value is known or available.
- Re-query the NV handle namespace and confirm whether
  `0x01B54D4C` is unoccupied.
- Do not retrieve, print, export, or request the Owner authorization value
  or index authValue in chat or logs. If Owner authorization is later
  required, it must be supplied through a controlled local secure input
  path in a separately authorized provisioning operation.

The next provisioning step remains separately gated by explicit authorization
after the read-only checks are reviewed. Until then, no DefineSpace, Increment,
Write, Undefine, hierarchy-auth change, TPM Clear, service installation, or
ACL change is permitted.

### 10.19 Production status

**Production remains LOCKED.** NVC-03 through NVC-11 are approved as design
defaults only. The approved design has not been instantiated in TPM state.


### 10.20 P5.9.28 — read-only pre-provision audit results

Machine 2 output supplied on 2026-12-26:

| Check | Result | Assessment |
|---|---|---|
| Windows `Get-TpmEndorsementKeyInfo -HashAlgorithm Sha256` | `IsPresent` rendered blank; `PublicKeyHash=NOT_AVAILABLE`; manufacturer certificate count 0 | EK identity not established by this cmdlet output |
| `TPM_PT_PERMANENT` | `0x00000004` | ownerAuthSet=0; endorsementAuthSet=0; lockoutAuthSet=1 |
| Candidate NV handle query from `0x01B54D4C` | response returned `0x01C00002`, `0x01C0000A`, `0x01C00016`, `0x01C00100`; no candidate handle | no collision observed at query time |
| TBS context create/close | both `0x00000000` | PASS |
| TPM mutation | NONE | confirmed by supplied output |

Interpretation limits:

- Microsoft documents `IsPresent` as a Boolean and `PublicKeyHash` as the EK public-key hash when available. The blank rendered `IsPresent` field is not the Boolean value `False`; the script did not test whether the returned object itself was null or inspect its runtime type. Therefore record the result as **EK object/hash not established**, not as proof that the TPM has no EK.
- A manufacturer certificate count of zero does not prove an EK key is absent. TCG allows the EK certificate to be unprovisioned; an EK may exist without a preinstalled persistent object or an EK certificate.
- `TPM_PT_PERMANENT=0x00000004` decodes as ownerAuthSet=CLEAR, endorsementAuthSet=CLEAR, and lockoutAuthSet=SET. The TCG definition says ownerAuthSet CLEAR means Owner authorization has not been changed with `TPM2_HierarchyChangeAuth` since the last `TPM2_Clear`. This flag does not reveal the current authorization bytes or prove an operator can successfully authorize an Owner-hierarchy command. Do not assume or transmit an empty authorization value based solely on this flag.
- The candidate NV handle was absent from the returned handles at the query time. This is not a reservation and can become stale if another process defines it. Re-run the collision check immediately before any separately authorized DefineSpace.
- The NV handles returned by the query are greater than the candidate; the query was not a general persistent-object inventory.

Relevant TCG behavior: an EK is a primary object under the Endorsement hierarchy. A TPM may have a manufacturer-injected EK, but it is not mandatory for that EK to be preinstalled as a persistent object. A persistent EK uses the TCG Endorsement primary-key handle range; the conventional RSA EK handle is `0x81010001`. If no persistent EK object exists, the TCG profile permits the EK public key to be returned by `TPM2_CreatePrimary`, which creates a transient object. That is not a read-only GetCapability/ReadPublic query and must be separately authorized before use.

### 10.21 P5.9.29 — next read-only EK discovery step

The next bounded probe is `TPM2_GetCapability(TPM_CAP_HANDLES)` beginning at `TPM_HT_PERSISTENT` (`0x81000000`) to enumerate persistent object handles only. This will establish whether the conventional EK persistent handle `0x81010001` (RSA) or another Endorsement primary-key handle is currently present.

- Do not call `TPM2_CreatePrimary`, `TPM2_EvictControl`, `TPM2_ReadPublic`, `TPM2_NV_Read`, or any hierarchy authorization command in this checkpoint.
- If an EK persistent handle exists, a separate ReadPublic request can be considered after inspecting the inventory.
- If none exists, do not create an EK automatically. A transient CreatePrimary probe requires a separate explicit authorization and a reviewed EK template; it must be paired with `TPM2_FlushContext` to release the transient object.
- Re-run the NV candidate handle collision check immediately before provisioning, even though the prior query returned no collision.

P5.9.28 is complete as a read-only audit, with EK identity still unresolved. P5.9.29 is a read-only persistent-handle inventory only. No TPM mutation is authorized.


### 10.22 P5.9.29-R1 — persistent EK handle inventory

Machine 2 repeated the read-only `TPM2_GetCapability(TPM_CAP_HANDLES)`
query beginning at `TPM_HT_PERSISTENT` (`0x81000000`). The corrected
parser returned:

- TBS context creation: `0x00000000`
- TBS submission: `0x00000000`
- TPM response code: `0x00000000`
- `TPM_MORE_DATA=0`
- Persistent handle count: 4
- Returned handles: `0x81000001`, `0x81000002`, `0x81000009`,
  `0x81010001`
- Non-`0x81xxxxxx` handles: none
- Conventional RSA EK persistent handle `0x81010001`: PRESENT
- Conventional ECC EK persistent handle `0x81010002`: NOT_RETURNED
- TBS context close: `0x00000000`
- TPM mutation: NONE

The persistent-handle inventory is complete for the queried range because
`TPM_MORE_DATA=0`. The RSA EK persistent object is present. This does not
yet validate its public area against a TCG EK profile, retrieve an EK
certificate, or establish a trusted device identity. The previous Windows
cmdlet output remains inconclusive because its `IsPresent` value rendered
blank and its hash was unavailable.

### 10.23 P5.9.30 — proposed EK ReadPublic verification

The next read-only TPM command under consideration is
`TPM2_ReadPublic` for handle `0x81010001` only. Its response would provide
the public area, Name, and Qualified Name needed to calculate and record a
SHA-256 digest of the canonical EK public area and compare the template
against the applicable TCG RSA EK profile.

This is a new TPM command and was not included in the previous persistent
handle inventory authorization. It requires separate explicit owner
authorization before execution. Do not read EK certificate NV indexes,
execute `TPM2_CreatePrimary`, alter persistent handles, or provision the
MNL counter in this checkpoint.

If separately authorized and successful, validate at minimum:
- returned handle is exactly `0x81010001`;
- public area type and parameters match the expected RSA EK profile;
- Name algorithm and computed Name are internally consistent;
- returned Name matches the Name recomputed from the public area;
- record only public material and its digest, never authorization secrets.

No EK identity pin is accepted merely because a handle exists. The EK
public-area/profile validation and certificate/trust validation remain
separate checks. Provisioning remains separately gated.

### 10.24 Production status

**Production remains LOCKED.** P5.9.29-R1 confirms a persistent RSA EK
handle but does not yet establish a validated EK identity. No TPM NV
mutation, Owner hierarchy authorization, service/ACL change, or Production
unlock occurred.


### 10.25 P5.9.30 — persistent RSA EK public-area verification

Machine 2 executed one read-only `TPM2_ReadPublic` against persistent handle
`0x81010001`. The TBS and TPM response codes were all
`0x00000000`; context close also succeeded. No TPM mutation occurred.

Observed public data:

| Field | Value |
|---|---|
| Handle | `0x81010001` |
| Marshalled TPMT_PUBLIC size | 314 bytes |
| Type | `0x0001` = TPM_ALG_RSA |
| Name algorithm | `0x000B` = SHA-256 |
| Object attributes | `0x000300B2` |
| authPolicy | `837197674484B3F81A90CC8D46A5D724FD52D76E06520B64F2A1DA1B331469AA` |
| Symmetric algorithm | `0x0006` = AES |
| Symmetric key size | 128 bits |
| Symmetric mode | `0x0043` = CFB |
| RSA scheme | `0x0010` = NULL |
| RSA key size | 2048 bits |
| RSA exponent field | 0 (TPM default 65537) |
| RSA modulus size | 256 bytes |
| TPM Name | `000B7F025C550FCAF8C29CD2B682F62E3F317C505A5FF32425FF2FC41880C67DADD5` |
| Qualified Name | `000B194F5550366D95327B8C08CBB25D5BADD0C1EA6D69EC4DBE8981A1A5477CBC78` |
| SHA-256(TPMT_PUBLIC) | `7F025C550FCAF8C29CD2B682F62E3F317C505A5FF32425FF2FC41880C67DADD5` |
| Recomputed Name match | TRUE |

The Name was independently recomputed as:
`nameAlg || SHA256(marshalled TPMT_PUBLIC)`. The result exactly matched the
Name returned by the TPM.

#### TCG RSA EK template comparison

The observed values match the TCG default **Template L-1: RSA 2048
(Storage)** in all template fields that can be compared on an instantiated
EK:

- TPM_ALG_RSA; SHA-256 Name algorithm.
- TPMA_OBJECT attributes: fixedTPM=1, fixedParent=1,
  sensitiveDataOrigin=1, adminWithPolicy=1, restricted=1, decrypt=1;
  stClear, userWithAuth, noDA, encryptedDuplication, and sign are CLEAR.
  The decoded value is `0x000300B2`.
- PolicyA digest for `TPM2_PolicySecret(TPM_RH_ENDORSEMENT)` exactly matches
  the 32-byte TCG value beginning `83719767` and ending `691AA`.
- AES-128-CFB; RSA scheme NULL; 2048-bit key; exponent field 0.
- The instantiated EK has a 256-byte RSA modulus. TCG's creation template
  reserves a 256-byte unique field initialized to zero; the actual persistent
  EK correctly contains its generated modulus rather than the template's
  zero buffer.

TCG EK Credential Profile v2.7 RC1 states that the original v2.0 RSA 2048
and ECC P256 templates are retained unmodified as L-1/L-2. The v2.7 document
is marked Public Review / Work in Progress; the comparison is therefore
cross-checked against the published TCG EK Credential Profile v2.0 R14
template, not treated as a new final normative release.

**P5.9.30 conclusion: TCG L-1 public-area template match — PASS.**

#### Identity and certificate boundary

This establishes that the persistent RSA EK public area matches the TCG
default L-1 template and that the returned Name is internally consistent.
It does not establish manufacturer provenance or certificate trust.

The earlier NV inventory contains handle `0x01C00002`, which the TCG
Low-Range mapping identifies as the RSA 2048 EK Certificate index. Its
public metadata was read, but its payload/certificate was not read. The
Windows EK cmdlet output previously supplied no usable hash and reported no
manufacturer certificates. Therefore:

- EK public-area continuity fingerprint is available:
  `7F025C550FCAF8C29CD2B682F62E3F317C505A5FF32425FF2FC41880C67DADD5`.
- Manufacturer EK certificate signature/chain is **NOT VERIFIED**.
- Matching the L-1 template is not equivalent to validating the certificate.
- Do not treat the fingerprint as a manufacturer-authenticated identity until
  a trusted EK certificate or separately approved local bootstrap procedure
  binds it to this machine.

### 10.26 P5.9.31 — proposed EK certificate validation

A possible next step is to read only the contents of the existing RSA EK
certificate NV index `0x01C00002`, then parse the X.509 certificate locally,
verify its chain to a trusted manufacturer/platform root, and compare its
SubjectPublicKeyInfo RSA modulus/exponent with the public modulus returned
for handle `0x81010001`.

This is a new TPM operation (`TPM2_NV_Read`) and was not included in the
P5.9.30 authorization. It requires separate explicit owner authorization.
Before doing so, confirm that the intended certificate trust roots are
available and that the local read authorization path can be used without
changing TPM hierarchy authorization. Do not attempt empty Owner authorization
or any auth-value guess. If certificate trust cannot be established from
existing local trust material, stop and retain the fingerprint as an
unverified local continuity identifier only.

No certificate payload has been read and no TPM mutation is authorized.

### 10.27 Production status

**Production remains LOCKED.** P5.9.30 validates the RSA EK public-area
profile match and TPM Name consistency only. No manufacturer certificate
has been validated, no production EK identity pin has been accepted, and
no NV provisioning, hierarchy authorization change, service/ACL change, or
Production unlock has occurred.


### 10.28 P5.9.30 — result interpretation and L-1 profile match

The supplied P5.9.30 output confirms:

- `TPM2_ReadPublic(0x81010001)` succeeded; TBS create, submit, and close all returned `0x00000000`.
- The returned object is RSA (`type=0x0001`), with SHA-256 Name algorithm (`0x000B`), a 2048-bit RSA modulus (256 bytes), exponent field 0 (effective default 65537), AES-128-CFB inner symmetric definition, and NULL RSA scheme.
- `TPMA_OBJECT=0x000300B2` decodes to fixedTPM, fixedParent, sensitiveDataOrigin, adminWithPolicy, restricted, and decrypt SET; stClear, userWithAuth, noDA, encryptedDuplication, and sign CLEAR.
- authPolicy is the exact 32-byte PolicyA digest for `TPM2_PolicySecret(TPM_RH_ENDORSEMENT)`.
- The TPM-reported Name was recomputed as `nameAlg || SHA256(TPMT_PUBLIC)` and matched exactly.
- SHA-256 of the 314-byte marshalled public area is:
  `7F025C550FCAF8C29CD2B682F62E3F317C505A5FF32425FF2FC41880C67DADD5`.

These values match the TCG default Template L-1 RSA 2048 Storage EK in every comparable public-template field. The actual instantiated EK contains its generated 256-byte modulus; the L-1 creation template reserves that unique-field area as 256 zero bytes. TCG EK Credential Profile v2.7 RC1 retains the original v2.0 RSA 2048 and ECC P256 templates unchanged as L-1/L-2. Version 2.7 RC1 is explicitly marked Work in Progress/Public Review; the template comparison is cross-checked against the published TCG EK Credential Profile v2.0 R14.

Status: **EK L-1 template match — PASS; EK manufacturer credential validation — NOT VERIFIED.** The public-area digest is a local continuity fingerprint only until certified provenance or an explicitly approved local bootstrap trust procedure binds it to the physical TPM.

### 10.29 P5.9.31 — certificate-index read authorization path

The prior NV public-area inventory identified handle `0x01C00002`, mapped by the TCG Low-Range registry to the RSA 2048 EK Certificate index. Its public attributes include OWNERREAD and its public data size is 896 bytes. The certificate payload has not been read.

The prior `TPM_PT_PERMANENT=0x00000004` result has:
- ownerAuthSet=CLEAR;
- endorsementAuthSet=CLEAR;
- lockoutAuthSet=SET.

TCG defines ownerAuthSet CLEAR as no `TPM2_HierarchyChangeAuth(ownerAuth)`
since the last `TPM2_Clear`. TCG Part 1 specifies that `TPM2_Clear` resets
ownerAuth, endorsementAuth, and lockoutAuth to EmptyAuth. Therefore the
current Owner hierarchy authorization is expected to remain EmptyAuth, subject
to the TPM's reported permanent-state semantics. This is a specification-based
state inference, not an authentication test.

A read of `0x01C00002` can use the OWNERREAD authorization path with a
password session and the current empty Owner authorization; this would not
change hierarchy authorization or NV state. A command authorization failure
must stop immediately; do not try alternate auth values or any hierarchy
change command.

### 10.30 P5.9.32 — proposed EK certificate verification

The next proposed operation is a single read-only `TPM2_NV_Read` over the
full 896-byte payload of EK certificate index `0x01C00002`, authorized
through OWNERREAD using the TCG-derived current EmptyAuth state.

The returned bytes would be parsed locally as X.509. Verification must:
- parse the certificate without normalizing or rewriting the stored DER;
- validate its chain using an explicitly selected trusted manufacturer or
  platform root already present in the local trust material;
- check validity, Basic Constraints, Key Usage, EK Certificate EKU/policy
  requirements where specified, and applicable TPM manufacturer/model
  attributes;
- compare the certificate SubjectPublicKeyInfo RSA modulus and exponent with
  the EK public key returned by `TPM2_ReadPublic(0x81010001)`;
- record only public certificate metadata, chain result, and public-key
  digest; never export an authorization secret.

If no trusted root is available, report the chain as untrusted and do not
invent or download a trust anchor as a substitute for the local trust policy.
The EK public-area digest remains a continuity fingerprint, not a
manufacturer-authenticated TPM identity.

This is a new TPM command (`TPM2_NV_Read`) and was not included in the
P5.9.30 approval. It requires separate explicit owner authorization. Do not
send it until authorized. No TPM mutation is authorized.

### 10.31 Production status

**Production remains LOCKED.** P5.9.30 confirms an exact TCG L-1 public-area
template match and Name consistency. Manufacturer EK certificate signature
and chain remain unverified. No NV certificate payload has been read, no TPM
state has been mutated, and no production identity pin has been accepted.


### 10.32 P5.9.32 — EK certificate payload read and public-key binding

Machine 2 performed one successful read-only `TPM2_NV_Read` of all 896
bytes from `0x01C00002` using OWNERREAD and the TCG-derived EmptyAuth
state. TBS create/submit/close and TPM response all returned
`0x00000000`; no TPM mutation occurred.

Certificate payload observations:

| Field | Result |
|---|---|
| NV index | `0x01C00002` |
| Payload length | 896 bytes |
| SHA-256(DER bytes) | `9B997837D1DE24F422BB73B77B8B25D69BF12D4CEBFC5D6E5D6D650A74B55FDA` |
| Subject | empty; TPM identity is carried in critical directoryName SAN |
| Issuer | `CN=CSME TGL PTT  01SVN` |
| Serial | `7D0F2FC7504E60E40FEC01CE0F2D859D` |
| Signature | ECDSA with SHA-384 (`1.2.840.10045.4.3.3`) |
| Not Before | 2021-03-21 00:00:00 UTC |
| Not After | 2049-12-31 23:59:59 UTC |
| Basic Constraints | critical, CA=FALSE |
| Key Usage | critical, Key Encipherment |
| Extended Key Usage | TCG Endorsement Key Certificate |
| CRL Distribution Point | `https://tsci.intel.com/content/OnDieCA/crls/OnDie_CA_CSME_Indirect.crl` |
| CRL Issuer | `OU=OnDie CA CSME Intermediate CA, CN=www.intel.com` |
| DER parse using Windows X509Certificate2 | PASS |
| DER parse using OpenSSL | PASS |

Subject Alternative Name identifies:
- TPM manufacturer: `id:494E5443` (INTC)
- TPM model: `TGL`
- TPM version identifier: `id:02580007`

The manufacturer and model fields agree with the prior Machine 2 Intel/TGL
TPM device-information audit. Certificate validity has not expired as of the
audit date 2026-12-26. Time validity does not imply signature, chain, or
revocation validity.

#### Exact EK public-key binding

The certificate RSA SubjectPublicKeyInfo was extracted locally. Its modulus
is 256 bytes and exponent is 65537. Using that modulus together with the
previous TPM2_ReadPublic values (type RSA, nameAlg SHA-256, attributes
`0x000300B2`, the exact 32-byte authPolicy, AES-128-CFB, NULL RSA scheme,
2048 keyBits, default exponent 0), the marshalled `TPMT_PUBLIC` was
reconstructed to exactly 314 bytes.

SHA-256 of that reconstructed TPMT_PUBLIC is:

`7F025C550FCAF8C29CD2B682F62E3F317C505A5FF32425FF2FC41880C67DADD5`

This exactly equals the TPM-reported public-area digest and the digest portion
of the TPM Name observed in P5.9.30. Therefore the certificate's RSA modulus
and exponent bind exactly to the public key held by the persistent EK object,
not merely to an RSA-2048 algorithm/size.

Status: **certificate-to-TPM public-key binding — PASS**.

#### ASN.1/DER parser interoperability finding

Windows X509Certificate2 and OpenSSL successfully parse the supplied
certificate. A stricter independent parser (Python cryptography/Rust X.509
decoder) rejects the certificate with an `EncodedDefault` error in
`Extension.critical`, extension index 5. OpenSSL ASN.1 inspection locates
an explicitly encoded BOOLEAN FALSE in the Subject Directory Attributes
extension. Because the X.509 Extension `critical` field has DEFAULT FALSE,
DER normally omits that default value.

This is recorded as a **DER canonical-encoding/interoperability anomaly**.
It does not alter the observed public-key match or make OpenSSL/.NET parsing
fail, but it must be resolved or explicitly accepted in the certificate
validation implementation. Do not normalize or rewrite the stored certificate
before signature verification; retain the exact 896-byte hash as the source
artifact and test the chosen verifier's parsing behavior explicitly.

#### Chain and revocation status

The leaf certificate is issued by `CSME TGL PTT 01SVN` and uses an Intel
indirect CRL whose CRL issuer is the static `OnDie CA CSME Intermediate CA`.
The manufacturer chain therefore requires the TPM-resident dynamic
intermediate certificates in NV index `0x01C00100` (public metadata size
1978 bytes from P5.9.20), in addition to Intel's static OnDie CA intermediate
and root certificates.

The repository documentation for `tpm2-trust/ek-dechainer` describes this
Intel OnDie chain pattern: static OnDie root/intermediate certificates and
three device/firmware-specific intermediate certificates exported from TPM
NV index `0x01C00100`. This is useful implementation evidence, but the
repository is third-party and is not itself the trust anchor. The certificate
chain and indirect CRL must still be cryptographically verified against an
independently trusted Intel root.

Current status:
- Leaf certificate payload read: PASS.
- Leaf RSA public key equals persistent TPM EK public key: PASS.
- Leaf TCG profile fields: consistent with L-1 EK template.
- Issuer signature verification: NOT YET PERFORMED.
- Full path to Intel OnDie root: NOT VERIFIED.
- CRL signature and revocation check: NOT VERIFIED.
- Manufacturer-authenticated EK identity: NOT YET ACCEPTED.

### 10.33 P5.9.33 — proposed read of TPM-resident dynamic EK chain

The next bounded operation is one read-only `TPM2_NV_Read` of the complete
1978-byte public payload from NV index `0x01C00100`. Its public metadata
from P5.9.20 has `OWNERREAD` set, and `TPM_PT_NV_BUFFER_MAX=2048` supports
the requested payload size in one read. The prior OwnerAuthSet=CLEAR state
is consistent with EmptyAuth as described in Section 10.28; still, use only
the approved OwnerREAD path and stop on any authorization error.

The returned bytes are expected to contain the three TGL-specific intermediate
certificates. Parse certificate boundaries without changing any DER bytes,
record individual SHA-256 hashes, and verify each issuer/subject and signature
edge. Then combine them with Intel's static OnDie CA CSME Intermediate and
OnDie CA Root certificates. Verify the leaf signature and the complete path
to the chosen trusted Intel root, then verify all applicable CRLs including
the indirect CRL issued by the OnDie CSME intermediate.

This is a new TPM2_NV_Read against a different NV index and is not covered by
the earlier authorization for `0x01C00002`. It requires separate explicit
owner authorization. Do not read the other EK certificate indexes. Do not
change hierarchy authorization, define or mutate NV indexes, or create keys.

### 10.34 Production status

**Production remains LOCKED.** P5.9.32 establishes that the TPM-resident
Intel EK certificate contains exactly the public key of the persistent RSA
EK and parses under Windows/OpenSSL. Manufacturer signature chain and CRL
status remain unverified. The strict DER parser interoperability anomaly
must be resolved before selecting a production certificate verifier. No
NV provisioning or TPM mutation has occurred.


### 10.35 P5.9.33 — dynamic TGL chain payload parsed

The exact 1978-byte payload read from NV index `0x01C00100` has SHA-256:

`49035B5A2027B9A3FDC7B745A84C75E1E3791185F1A25767F93A0053F628A20D`

The concatenated DER payload splits exactly into three certificates at ASN.1
SEQUENCE boundaries, with no trailing bytes:

| Payload order | DER bytes | Subject | Issuer |
|---|---:|---|---|
| 1 | 708 | `CN=CSME TGL ROM CA` | `OU=On Die CSME P_TGL 00002004 Issuing CA, CN=www.intel.com` |
| 2 | 631 | `CN=CSME TGL SVN01 Kernel CA` | `CN=CSME TGL ROM CA` |
| 3 | 639 | `CN=CSME TGL PTT  01SVN` | `CN=CSME TGL SVN01 Kernel CA` |

Total: 708 + 631 + 639 = 1978 bytes.

All three use ECDSA with SHA-384 and are valid from 2021/2019 through
2049-12-31. Subject Key Identifiers / Authority Key Identifiers establish
the expected adjacency:

- Certificate 2 AKI equals Certificate 1 SKI.
- Certificate 3 AKI equals Certificate 2 SKI.
- The EK leaf certificate AKI (from the leaf's supplied OpenSSL output)
  equals Certificate 3 SKI.

OpenSSL signature verification using each preceding dynamic certificate as
the explicitly supplied verification issuer succeeded for:
- Certificate 2 signed by Certificate 1.
- Certificate 3 signed by Certificate 2.

The leaf signature has not yet been independently verified against
Certificate 3 in this checkpoint. Chain text relationship and AKI/SKI
matching alone do not replace signature verification.

The first dynamic certificate's Authority Information Access points to the
TGL-specific static issuing CA:
`https://tsci.intel.com/content/OnDieCA/certs/TGL_00002004_OnDie_CA.cer`.
Its CRL distribution point is:
`https://tsci.intel.com/content/OnDieCA/crls/TGL_00002004_OnDie_CA.crl`.

**Important chain correction:** this device is Intel TGL (Tiger Lake), not
the MCC branch used in the third-party tpm2-verifier Intel example. The
MCC-specific static issuer `MCC_00001881_OnDie_CA.cer` must not be inserted
as the issuer of this device's ROM CA. The correct device-specific static
issuer is `TGL_00002004_OnDie_CA.cer`. The common upper chain still points
through Intel's OnDie CA CSME Intermediate and OnDie CA Root, to be retrieved
and pinned/validated separately.

### 10.36 P5.9.34 — chain validation execution gate

The remaining chain validation must use the device-correct TGL static issuer,
not the MCC issuer example. Retrieve these public objects from their
certificate-declared Intel HTTPS locations:

- `TGL_00002004_OnDie_CA.cer` (AIA of dynamic ROM CA);
- `OnDie_CA_CSME_Intermediate.cer`;
- `OnDie_CA_RootCA_Certificate.cer`.

Check the SHA-256 of the OnDie root against an independently established
Intel root fingerprint before treating it as a trust anchor. The third-party
tpm2-verifier vendor store currently documents
`BEB40BB7507B33967226AA80E084749FBB6593893C642E818D682E9A8D07FC24`
for that root, retrieved 2026-10-10; this is corroborating data, not itself
an Intel signature or sufficient trust establishment.

Retrieve and verify signatures, issuer relationships, freshness and revocation
for the relevant CRLs:
- `TGL_00002004_OnDie_CA.crl` for the TGL ROM certificate;
- `OnDie_CA_CSME_Indirect.crl` for the indirect per-device CSME chain,
  signed by the CSME Intermediate CA (the CRL issuer);
- `OnDie_CA.crl` for certificates issued by the common OnDie root/upper CA
  hierarchy, as applicable to the actual issuer certificates.

OpenSSL verification must enable extended/indirect CRL handling. Do not use
a CRL merely because its URL is present; verify the CRL signature under the
CRL issuer and enforce thisUpdate/nextUpdate freshness. The validation must
also independently verify the EK leaf signature under the TGL PTT CA
certificate, all three dynamic intermediate signatures, the TGL static CA
signature, CSME Intermediate signature, and root self-signature/identity.

The exact leaf certificate bytes must be used. A strict DER parser's
`EncodedDefault` rejection remains a known interoperability anomaly; do not
rewrite the original DER before signature verification. OpenSSL's successful
parse does not, by itself, establish that every strict DER parser will accept
the object.

No manufacturer chain or CRL verification is claimed complete yet.
P5.9.34 requires locally available exact certificate/CRL bytes and a
separately justified root pin. No TPM command is required for certificate
chain verification; no further TPM reads or mutations are authorized or
needed for this checkpoint.

### 10.37 Production status

**Production remains LOCKED.** P5.9.33 confirms exact parsing of the
three TGL-specific dynamic intermediate certificates and two internal
signature links. The leaf signature, TGL static issuer, common Intel chain,
trust-anchor pin, and all applicable CRLs remain to be verified. EK
manufacturer trust is not yet accepted.


### 10.38 P5.9.34-R1 — .NET 8 chain verification results

The Machine 2 .NET 8 verification output supplied on 2026-12-26 reported:

- Intel OnDie root SHA-256: `BEB40BB7507B33967226AA80E084749FBB6593893C642E818D682E9A8D07FC24`; matches the pinned reference used by the probe.
- CSME Intermediate SHA-256: `5E3EEE5748AC13E0B3D1227FCDC4751AA1402DDE8031D21F63CB4ECF43F02440`; matches the vendor-store reference.
- Dynamic chain split: exactly three certificates of 708, 631, and 639 bytes.
- `SIGNATURE_CHAIN_NO_REVOCATION=PASS`; all seven chain elements report `NoError`.
- `CHAIN_WITH_ONLINE_REVOCATION=FAIL`; leaf EK and two upper per-device intermediate certificates report `RevocationStatusUnknown` and `OfflineRevocation`. The remaining chain elements report `NoError`.

Interpretation: certificate signature/path construction and root pin comparison passed. Online revocation did not complete because the Windows revocation function could not reach or obtain status from the CRL/revocation servers for the leaf and the two dynamic certificates. This result does **not** mean revoked and does **not** mean good; status is **UNKNOWN / NOT CHECKED** for those certificates.

The TGL path's relevant CRL distribution points are:
- `TGL_00002004_OnDie_CA.crl` for the per-device ROM CA.
- `OnDie_CA_CSME_Indirect.crl` for the per-device Kernel CA, PTT CA, and EK leaf; it is an indirect CRL whose cRLIssuer is the Intel OnDie CA CSME Intermediate CA.
- `OnDie_CA.crl` for the static upper OnDie CA hierarchy, as specified by the corresponding issuer certificates.

The next probe should test the three exact HTTPS CRL URLs individually from Machine 2 and record HTTP result, content length, and SHA-256, writing only to a temporary directory. It must not add certificates/CRLs to Windows stores. If the network cannot retrieve them, preserve UNKNOWN and investigate network/proxy/DNS/clock configuration only within approved read-only scope. If retrieved, CRL signature, issuer, AKI, CRL Number, thisUpdate/nextUpdate, and revoked serials must be independently checked, including indirect CRL semantics. The CRL itself is not a trust anchor.

The root fingerprint comparison used in this audit matches the third-party tpm2-verifier vendor data reference. The Intel certificate was retrieved over HTTPS by the supplied script, but a final evidence package should retain the download URL, retrieval timestamp, and local TLS validation result. The third-party repository's digest is corroborating evidence, not a substitute for an independently authenticated Intel trust anchor.

**P5.9.34 status:** signature/path validation PASS; root fingerprint comparison PASS; revocation validation INCOMPLETE/UNKNOWN due OfflineRevocation. No TPM mutation occurred.

### 10.39 P5.9.35 — direct CRL retrieval preflight

Next operation: ordinary HTTPS GET of the three CRL distribution point URLs, one each, with normal Windows TLS certificate validation, recording only URL, HTTP status, byte length, SHA-256, and download error type. Store files in a temporary local directory for offline signature/revocation validation. Do not change Windows certificate stores, proxy settings, firewall, system time, or TPM state.

No manufacturer EK trust is accepted until all applicable CRLs are signature-verified, current, correctly scoped (including indirect CRL issuer and certificateIssuer semantics), and show the leaf and intermediate serials are not revoked.


### 10.40 P5.9.39 — Intel EK chain CRL coverage and freshness policy

Date: 2026-12-26

The Machine 2 read-only CRL audit established the following distribution-point
mapping and signature results:

| Certificate scope | CRL | Signature / scope evidence | Entries |
|---|---|---|---:|
| EK leaf, dynamic SVN01 Kernel CA, dynamic PTT CA | `OnDie_CA_CSME_Indirect.crl` | Signature verified with CSME Intermediate CA; CRL Issuing Distribution Point marks Indirect CRL; EK leaf DP names this URL and CSME Intermediate as cRLIssuer | 0 |
| Dynamic ROM CA | `TGL_00002004_OnDie_CA.crl` | Signature verified with TGL static issuing CA | 0 |
| TGL static issuing CA | `OnDie_CA_CSME_Product.crl` | Signature verified with CSME Intermediate CA; dump shows only CRL Number and Authority Key Identifier extensions (no Issuing Distribution Point extension) | 0 |
| CSME Intermediate CA | `OnDie_CA.crl` | Signature verified with Intel OnDie Root CA | 0 |
| Intel OnDie Root CA | No CRL Distribution Point in certificate dump | Self-signed trust anchor; no self-revocation CRL is required for this path | N/A |

The Product CRL issuer matches the CSME Intermediate CA. Its CRL Number is
01, and its ThisUpdate is 2019-04-04 07:00 UTC with NextUpdate
2050-01-01 06:59 UTC. The TGL static CRL has ThisUpdate 2019-09-19
07:00 UTC and NextUpdate 2050-01-01 06:59 UTC. The Intel Root CRL has
ThisUpdate 2019-08-15 01:20 UTC and NextUpdate 2050-01-01 06:59 UTC.
The CSME Indirect CRL has ThisUpdate 2026-12-18 07:00 UTC and NextUpdate
2027-04-01 07:00 UTC. All four CRLs were retrieved over HTTPS and their
reported entries count is zero. All four CRL signature checks completed
successfully using their mapped issuer certificates.

#### Approved freshness policy

The user explicitly approved this policy on 2026-12-26:

- Dynamic CRLs, including the Intel CSME Indirect CRL: maximum age of
  **30 days**, measured from ThisUpdate at the time of validation.
- The three Intel static CRLs — TGL static, Intel Root, and CSME Product —
  are exempt from the 30-day maximum-age rule. They are accepted under the
  manufacturer's currently declared NextUpdate, provided signature,
  issuer/scope, and revoked-entry checks pass.
- The static-CRL exception is a deliberate manufacturer-specific policy
  decision because these Intel CRLs are long-lived static publications
  dating from 2019; it is not evidence that their contents are recently
  refreshed.
- Every CRL must still have a valid signature, the expected issuer and
  distribution-point scope, and a current validation time within its
  ThisUpdate/NextUpdate interval. A missing, malformed, not-yet-valid,
  expired, incorrectly scoped, or signature-invalid CRL fails closed.
- The 30-day dynamic freshness limit and static-CRL NextUpdate exception
  are policy constraints for this Intel EK chain only; do not generalize
  them to unrelated PKIs without approval.

At the 2026-12-26 audit date, the CSME Indirect CRL is 8 days old and
satisfies the approved 30-day limit. The three static CRLs are older than
30 days but are within their declared NextUpdate dates and are accepted
under the explicit exception. This exception does not remove the residual
risk that a static CRL may not reflect a later revocation until its
manufacturer-declared update schedule changes.

**P5.9.39 result:** mapped CRL signature/scope checks and the approved
freshness policy are recorded. Revocation-list contents show zero entries
for the four retrieved CRLs. This is a CRL-based non-listing result, not
an online OCSP result or a guarantee of instantaneous revocation status.

**Production remains LOCKED.** This checkpoint does not provision TPM
state, alter Windows configuration, install services, accept a Production
trust root, or authorize Production execution.
