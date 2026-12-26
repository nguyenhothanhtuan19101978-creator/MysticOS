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
