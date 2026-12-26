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

### Current evidence assessment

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

## 8. Next checkpoint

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
