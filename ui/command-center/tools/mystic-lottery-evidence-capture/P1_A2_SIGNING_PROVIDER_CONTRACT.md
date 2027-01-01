# P1-A2 host-local Ed25519 signing provider contract

**Status:** Approved design; implementation and provisioning are not authorized by this document alone.  
**Scope:** P1-A2 deployment-manifest v2 attestation only. This is not the P5 release-provenance signer contract.

## 1. Approved decisions

1. M1 and M2 use separate, independently generated Ed25519 keypairs. No private-key copy, synchronization, import, replication, or cross-host fallback is permitted.
2. Private keys are stored as **unencrypted PKCS#8 PEM** files in host-local custody. Each key file is protected by a restrictive NTFS DACL: read access for that host's approved broker service identity and only explicitly approved administrative principals. No broad interactive/user groups are permitted.
3. The broker opens only its own host's key file read-only and imports the key only for one signing operation. It does not cache a private-key object between requests, return key bytes, or pass key material to Supervisor, Worker, Node, or the P5 signer.
4. The provider uses Bouncy Castle Ed25519, pinned to version 2.7.0 to match the P1-A2 Supervisor verifier. It must not assume .NET 8 or Windows CNG provides the required Ed25519 API.
5. P1-A2 signing is separate from P5 release-manifest and provenance signing, including P5 request schemas, key IDs, environment variables, and privateKeyPem interfaces.

These decisions approve a provider design only. They do not authorize key generation, key-file creation, custody-directory creation, ACL changes, service installation/start, production signing requests, or production activation.

## 2. Host profile and immutable provider inputs

The provider selects a host profile internally after the broker has authenticated its own service identity and host binding. No request field may select or override a host profile.

| Input | M1 | M2 |
|---|---|---|
| P1-A2 key ID | mysticos-p1-a2-deployment-ed25519-2026-01 | mysticos-p1-a2-deployment-ed25519-m2-2026-01 |
| Planned custody root | G:\MysticOS-KeyCustody\Private | T:\MysticOS-KeyCustody\Private |
| Keypair | M1-only independent keypair | M2-only independent keypair |
| Broker qualification | M1-specific service/host binding remains subject to acceptance | Not qualified; machine binding, service identity and client SID remain unresolved |

The custody roots are approved design references, not evidence that directories or keys exist. The exact key-file leaf name and fixed absolute path must be committed as host-owned provider configuration before implementation acceptance. The path must not be supplied by a caller, manifest, command line, environment variable, or deployment bundle.

M1's existing machine-SID guard must not be weakened. M2 must not be enabled by copying M1 configuration or by adding a fallback to the M1 key.

## 3. Provider interface and signing semantics

The provider is an internal broker component, not a general-purpose cryptographic API.

Conceptual interface:

- Input: the validated lowercase 64-character SHA-256 digest of the exact deployment-manifest file bytes, plus the internally selected host profile.
- Output: exactly one 64-byte Ed25519 signature, or a fail-closed error.
- No method returns a private key, private seed, PKCS#8 DER, PEM, or key object to a caller.
- No caller-supplied key ID, host ID, key path, keyring path, algorithm, signing context, output path, or arbitrary message is accepted.

The broker constructs the signed message itself, byte-for-byte:

    UTF8("MysticOS P1-A2 deployment manifest v2\nsha256:" + digest + "\n")

The digest is lowercase hexadecimal SHA-256 of the exact deployment-manifest file bytes. The provider rejects any digest not matching ^[0-9a-f]{64}$.

The broker returns the fixed P1-A2 v2 detached-attestation envelope defined in the master contract:

- schemaVersion: 1
- attestationType: mysticos-p1-a2-deployment-manifest-v2
- algorithm: Ed25519
- keyId: selected from the immutable host profile
- manifestSha256: sha256:<lowercase digest>
- signature: canonical Base64 encoding of exactly 64 signature bytes

The signing context, envelope type, algorithm and key ID are broker-owned constants/profile values. They are not caller-selectable. The provider does not sign P5 manifests, provenance attestations, arbitrary byte strings, or arbitrary domain-separation contexts.

The request/response wire schema and endpoint must be P1-A2-specific. Do not silently overload the existing P5 release-signing operation. The current P5 named-pipe endpoint and its M1-only client binding remain unchanged until a separately reviewed integration design explicitly defines the P1-A2 endpoint and host-specific client authorization.

## 4. PKCS#8 PEM parsing and key binding

The only accepted private-key file representation is one unencrypted PKCS#8 PEM object with label PRIVATE KEY and Ed25519 algorithm OID. Reject:

- ENCRYPTED PRIVATE KEY, legacy RSA PRIVATE KEY, EC PRIVATE KEY, OpenSSH keys, raw seed files, and every other PEM label or key format;
- malformed, truncated, oversized, empty, multiple-object, or trailing non-whitespace PEM content;
- any parsed private-key algorithm other than Ed25519;
- a private key whose derived public key does not byte-match the one active public key in the selected host's independently provisioned keyring;
- a keyring whose active key ID differs from the immutable host-profile key ID, has more than one active key, or violates the exact keyring v1 schema/lifecycle rules in the master contract.

The provider derives the public key from the imported private key and compares the raw 32-byte Ed25519 public key to the selected SPKI public key from that host's keyring. A matching key ID alone is insufficient. The public keyring remains a separate trust input; it must never be loaded from the deployment bundle or caller request.

The provider uses strict parsing and canonical encoding checks. It must not normalize malformed input into an accepted key. Key validity and status checks must use the same keyring v1 semantics as the Supervisor verifier: active/retired/revoked status, validity timestamps, and the one-active-key maximum. A signing operation requires the host-profile key to be active and within its signing validity interval; retired keys are verification-only and cannot sign.

## 5. File-system and ACL boundary

Before reading the private-key file, the provider must:

1. Resolve only the immutable absolute path for the authenticated host profile.
2. Validate the custody root and every path component for reparse points; reject reparse points and unexpected filesystem object types.
3. Validate the key file's owner and DACL against a host-specific exact allowlist. The broker service SID receives Read only. SYSTEM and administrative principals may receive only the rights explicitly approved for that host. No inherited, broad, interactive, Worker, or Supervisor access is allowed unless a later signed decision explicitly changes this contract.
4. Open the file read-only with sharing that prevents concurrent write/delete replacement while the handle is open; validate the opened file's bounded length and read bytes through that handle.
5. Fail closed on missing files, access denial, unexpected owner/ACE, inheritance, reparse point, file replacement/race, invalid length, or read instability.

The exact owner and administrative-principal SID set, DACL rights, inheritance policy and key-file path leaf are implementation prerequisites requiring a host-specific ACL specification and approval. This document does not create or change any ACL.

The existing deployment Trust DACL is not automatically the private-key custody DACL. Do not add the Worker or Supervisor identity to private-key custody merely because they participate elsewhere in P1-A2.

## 6. In-memory handling and failure behavior

- Read and parse the key only after request schema, client authorization, host binding, digest syntax and host-profile checks pass.
- Do not retain PEM text, DER buffer, private-key object, or signature operation state in a static field, singleton cache, pool, environment variable, child-process argument, log, crash diagnostic, or response other than the resulting signature.
- Zero temporary mutable byte buffers with the platform cryptographic zeroing primitive in finally blocks on both success and failure. Keep the imported private-key object and signer operation scoped to one request and release all references immediately afterward.
- Managed-runtime object disposal and garbage collection do not guarantee that every internal copy has been securely erased. The implementation must not claim guaranteed heap zeroization unless the selected cryptographic API provides and verifies that property.
- Never log private-key bytes, PEM text, DER, seed, or full signing input. Diagnostics may identify a failure stage and exception category without embedding secret material.
- Any parse, ACL, host-binding, key-ID, public-key-match, key-status, signing, serialization, or response-validation failure returns a generic fail-closed error. It must not fall back to another host key, another provider, P5, a development key, or an environment variable.

## 7. Required negative and positive tests

Provider implementation acceptance requires deterministic tests for at least:

1. A valid host key imports, derives the expected public key, and produces a signature verified by the existing P1-A2 Ed25519 verifier.
2. M1 private key is rejected under M2 profile and vice versa, including same key ID with a different host keyring and cross-host fallback attempts.
3. Wrong key ID, wrong algorithm, mismatched derived public key, zero active keys, multiple active keys, revoked key, retired key, and out-of-window key all fail closed.
4. Encrypted PKCS#8, non-PKCS#8 PEM labels, multiple PEM objects, trailing garbage, malformed Base64, truncated DER, empty file and oversized file are rejected.
5. Reparse-point path/file, unexpected owner, inherited ACE, broad principal, Worker/Supervisor ACE, missing broker read access, and concurrent replacement are rejected.
6. Invalid digest length/case/characters, caller-supplied key/path/host/context fields, unknown request fields, duplicate JSON keys, and P5 operation names are rejected before private-key import.
7. No private-key material appears in response, stdout, stderr, structured diagnostics, or exception messages.
8. Temporary byte buffers are cleared on success and tested failure paths; provider instances do not retain key objects across requests.
9. The output envelope has exact keys, fixed P1-A2 v2 context/type/algorithm, host-profile key ID, canonical Base64 and exactly 64 signature bytes.

Synthetic test keys may be used only in isolated tests. Tests must never create or provision production host keys.

## 8. Implementation boundary and acceptance

Implementation may add a dedicated P1-A2 provider and endpoint in the Release Signer broker repository, plus the minimum host-profile configuration and tests. It must preserve the existing P5 service operation, M1 machine-SID guard, client identity allowlist, pipe security descriptor, and fail-closed behavior unless a separate reviewed decision authorizes a change.

Before implementation can be accepted, separately resolve:

- exact key-file path leaf and exact per-host ACL/owner policy;
- M1 broker service identity, host binding, and authenticated Supervisor client SID at runtime;
- M2 machine identity, broker service identity, client SID, service installation model and host-binding qualification;
- the P1-A2-specific pipe endpoint and bounded request/response schema;
- whether the broker is authorized to sign a digest supplied by the authenticated Supervisor, or must independently obtain and validate manifest bytes under a separately approved input boundary.

No key generation, key-file provisioning, custody directory creation, ACL mutation, service installation/start, production signing, or deployment activation is authorized by this provider contract.

**Current disposition:** provider design approved; implementation not yet present; M1/M2 production signing not qualified; P1-A2 remains OPEN / PRODUCTION BLOCKED.


## 9. P1-A2 signing broker request/response protocol — approved

**Decision:** The request/response boundary below is approved for P1-A2 design. Implementation, key provisioning, service installation, ACL mutation and production activation remain separately gated.

### Endpoint and caller authorization

- Use the dedicated P1-A2 named pipe `MysticOS.P1A2.SigningBroker.v1`.
- Do not reuse or overload the P5 pipe `MysticOS.ReleaseSignerBroker.v1`; the P5 service endpoint, client identity allowlist and M1 machine-SID guard remain unchanged.
- The only currently approved caller identity is the host-local `NT SERVICE\\MysticOSSupervisor` SID, authenticated by the broker before request parsing or private-key access.
- Broker host profile and key ID are selected internally from the authenticated, qualified host. No caller field can select a host, key, key path, keyring, digest, algorithm or signing context.
- M1 runtime client SID/host binding and M2 broker/client identity qualification remain implementation acceptance prerequisites. This approval does not qualify M2.

### Request schema v1

The request is one bounded JSON object with exactly these fields; duplicate, missing or unknown fields are rejected:

```json
{
  "schemaVersion": 1,
  "requestId": "UUID",
  "operation": "sign-p1-a2-deployment-manifest-v2",
  "manifestBase64": "<canonical Base64 of exact deployment-manifest v2 file bytes>"
}
```

- The payload contains the exact manifest file bytes, encoded as canonical Base64. The decoded manifest is bounded to 1 MiB.
- `requestId` is a UUID used only for request/response correlation. It is not an authorization token, replay exemption, or idempotency guarantee.
- No caller-supplied digest, key ID, host ID, key/path/keyring location, context, algorithm, output path or arbitrary message is accepted.
- The broker authenticates the client SID before decoding/parsing the request or opening the key file.

### Broker validation and signing

1. Decode canonical Base64 and enforce the 1 MiB manifest byte limit.
2. Compute SHA-256 inside the broker over the exact decoded manifest bytes; encode the digest as lowercase hexadecimal.
3. Strictly parse and validate deployment-manifest v2 using the same exact-field, duplicate-field, path and readiness-tuple rules as the Supervisor's `WindowsDeploymentManifest.Parse` implementation.
4. Resolve the immutable host profile internally and enforce its one active key ID and independent host keyring/public-key binding.
5. Construct the fixed P1-A2 v2 signing message defined in §3 and sign it using only that host's private key.
6. Return the fixed attestation envelope. Never return key material or sensitive exception detail.

**Authorization boundary explicitly approved:** An authenticated `NT SERVICE\\MysticOSSupervisor` on a qualified host is authorized to request an attestation for any deployment-manifest v2 payload that passes the broker's strict syntactic/schema/readiness validation. The broker does **not** independently open or hash the manifest's referenced Node executable, Worker bundle or config artifacts before signing. Artifact-file existence, reparse-point checks and artifact SHA-256 verification remain mandatory responsibilities of the Supervisor deployment pipeline before launch. A valid attestation alone does not prove that referenced artifacts currently match their declared hashes.

### Response schema

Success response has exactly these fields:

```json
{
  "schemaVersion": 1,
  "requestId": "UUID",
  "ok": true,
  "attestation": {
    "schemaVersion": 1,
    "attestationType": "mysticos-p1-a2-deployment-manifest-v2",
    "algorithm": "Ed25519",
    "keyId": "<immutable host-profile key ID>",
    "manifestSha256": "sha256:<64 lowercase hexadecimal characters>",
    "signature": "<canonical Base64 encoding of exactly 64 bytes>"
  }
}
```

Failure response is a bounded, exact-schema object containing `schemaVersion`, the matching `requestId`, `ok: false`, and a stable non-sensitive `error` code. Do not return exception messages, filesystem paths, key identifiers beyond what is necessary, or private-key/provider internals on failure. All malformed, unauthorized, oversized, unsupported and cryptographic failure paths are fail-closed.

### Required protocol tests

- Wrong client SID is rejected before request parsing and before key-file access.
- Duplicate/unknown/missing JSON fields, invalid UUID, wrong operation, malformed/non-canonical Base64, oversized manifest and trailing frame data are rejected.
- Caller attempts to supply host/key/path/keyring/digest/context/algorithm/output fields are rejected.
- Manifest schema/readiness violations are rejected before key import.
- Broker-computed digest matches SHA-256 of the exact submitted manifest bytes.
- M1/M2 host-key separation and no fallback are enforced.
- Success envelope exact keys, request correlation, immutable host key ID, digest and canonical 64-byte signature are verified.
- Failure responses are stable, bounded and contain no sensitive exception details.
- P5 endpoint behavior and M1-only machine-SID guard remain unchanged.

This approved protocol supersedes the open protocol/input-boundary decisions listed in §8. All other implementation prerequisites and production blocks remain in force.

## 10. P1-A2 named-pipe transport framing — approved

The P1-A2 endpoint defined in §9 uses the following bounded transport contract:

- Encoding: strict UTF-8 without a byte-order mark (BOM). Invalid UTF-8 and BOM-prefixed frames are rejected.
- Frame header: exactly four bytes containing an unsigned 32-bit payload length in little-endian order.
- Request frame: maximum complete frame payload is 2 MiB. The limit applies to the UTF-8 JSON body after the four-byte header and includes the Base64 manifest and JSON envelope.
- Response frame: maximum complete frame payload is 16 KiB. The limit applies to the UTF-8 JSON body after the four-byte header.
- Each frame body contains exactly one JSON object conforming to the approved request or response schema in §9. Reject malformed JSON, duplicate/unknown/missing fields, invalid encoding, zero/oversized lengths, truncated frames and trailing bytes.
- One request and one response are permitted per connection. After the response is written, the broker closes the connection. Multiple requests, concatenated frames, unsolicited second frames and pipelining are not supported.
- The receiver must enforce the declared length before allocating or reading the body, use bounded reads, and reject premature EOF. It must not treat a partial header or body as a valid frame.
- Failure responses remain bounded by 16 KiB and use the stable non-sensitive error schema in §9. Never return stack traces, exception messages, custody paths, private-key/provider internals or other sensitive diagnostics.

The four-byte length prefix is not included in the payload length. All length arithmetic must be checked for overflow before allocation or read. This framing is specific to `MysticOS.P1A2.SigningBroker.v1`; it does not modify the P5 pipe protocol.

**Approval boundary:** this section approves transport framing design only. It does not authorize broker implementation, key generation/provisioning, custody-directory creation, ACL mutation, service installation/start, production signing or deployment activation.


## 11. M2 DPAPI CurrentUser custody amendment — approved design decision

**Decision date:** 2026-12-30  
**Decision:** M2 retains the existing virtual service identity `NT SERVICE\\MysticOSP1A2SigningBroker` as the Windows DPAPI `CurrentUser` protection principal. M2 does not require a Windows Edition upgrade or BitLocker for this proposed custody design. This amendment is M2-only; M1's approved PEM custody design is unchanged.

This section supersedes conflicting M2-specific unencrypted-PEM-at-rest, PEM-file parsing, and BitLocker precondition statements in this contract and in the M2 bootstrap procedure. It does not supersede the Ed25519 algorithm, key IDs, keyring v1 schema, signing context, attestation envelope, broker protocol, host separation, or fail-closed requirements.

### 11.1 M2 protected-key representation

- Generate an independent M2 Ed25519 keypair inside the qualified broker identity context using the approved Bouncy Castle 2.7.0 implementation.
- Serialize the private key only to a bounded transient PKCS#8 representation in broker memory, then protect those bytes using Windows DPAPI with `DataProtectionScope.CurrentUser`. Do not use `LocalMachine`.
- Persist only the DPAPI-protected ciphertext at the immutable M2 path `T:\\MysticOS-KeyCustody\\Private\\m2-deployment-ed25519.dpapi`. No plaintext PEM, DER, seed, or private-key file is written to disk.
- On each signing request, read the bounded ciphertext through a validated handle, unprotect it under the same broker service identity/profile, parse the PKCS#8 Ed25519 key in memory, verify its derived public key against the active M2 keyring entry, sign once, and release temporary state. Do not cache private-key objects between requests.
- The public keyring remains at the source-bound Trust path `C:\\ProgramData\\MysticOS\\LotteryEvidenceCapture\\Trust\\ed25519-keyring.json`; its schema and independent trust role do not change.
- M1 continues to use its separately approved host-local PEM custody profile. No M1/M2 private-key movement, synchronization, import, or fallback is permitted.

### 11.2 Identity and DPAPI profile qualification

The selected DPAPI principal is the existing virtual service identity `NT SERVICE\\MysticOSP1A2SigningBroker`. This is an approved design choice, **not evidence that DPAPI CurrentUser works under that identity on this M2 installation**.

Before any production key generation or provisioning, an isolated non-production qualification must establish:

1. The service can load and retain a usable user profile across service stop/start and machine restart.
2. DPAPI CurrentUser Protect and Unprotect succeed when executed under the exact service SID and that profile.
3. A different local account and the Supervisor/Worker identities cannot unprotect the test blob.
4. Loss, reset, recreation, or corruption of the service profile/master-key material causes a stable fail-closed result; there is no automatic key regeneration or trust-anchor replacement.
5. A protected test blob remains readable after service restart and machine restart, with no profile or master-key migration assumptions.
6. The service SID can read the ciphertext under the exact approved DACL, while Supervisor and Worker cannot read it.
7. A test Ed25519 signature verifies using the existing `WindowsEd25519SignatureVerifier` and the corresponding synthetic public keyring.

The qualification must not create the production keypair, write production trust artifacts, alter production ACLs, install/start the production broker, or invoke production signing.

### 11.3 Security boundary and limitations

DPAPI CurrentUser binds protection to the Windows user/profile cryptographic context, not exclusively to one process. Any code executing as the same service identity may be able to invoke DPAPI Unprotect. It is not an HSM and does not protect against a fully compromised host administrator, service identity compromise, or malicious code running as the broker identity. NTFS DACLs remain mandatory defense-in-depth for the ciphertext and custody directory.

The DPAPI profile/master-key recovery and backup model must be separately documented before production provisioning. Do not copy the service profile, DPAPI master keys, ciphertext, or private key to another host as a recovery shortcut. Loss of the DPAPI protection context requires an explicitly approved key-rotation and trust-anchor update; it must never trigger silent key regeneration.

### 11.4 Provisioning and acceptance boundary

The exact ciphertext path is fixed above. The custody directory remains `T:\\MysticOS-KeyCustody\\Private`. The runtime broker receives Read only on the ciphertext; SYSTEM and BUILTIN\\Administrators retain only separately approved administrative rights. No Supervisor, Worker, Users, Everyone, or Authenticated Users access is permitted.

This amendment approves the M2 custody design and the identity principal only. It does **not** authorize implementation, profile creation/configuration, directory/file creation, key generation, DPAPI blob creation, ACL mutation, service installation/start, production signing, or deployment activation. All M2 DPAPI qualification gates remain open. P1-A2 remains OPEN / PRODUCTION BLOCKED.


## 12. M2 DPAPI qualification execution record — 2026-12-30

The approved M2 DPAPI CurrentUser design in §11 has entered isolated non-production qualification, but **has not passed**.

### Temporary service attempt and blocker

- The operator-authorized harness scaffold and Release build succeeded (zero warnings and zero errors); SCM accepted creation of the temporary `MysticOSP1A2SigningBroker` service under `NT SERVICE\\MysticOSP1A2SigningBroker`.
- Starting that service from the user's profile TEMP location failed with SCM Event 7000 / Win32 error 5, “Access is denied.” Event 7045 recorded the temporary service registration. Cleanup removed the temporary service; a subsequent read-only query reported service-not-installed.
- The service SID was read back as `S-1-5-80-2719026870-3788600288-1021925581-2228726692-3149409368`. The inspected profile TEMP ACL chain did not explicitly grant that SID. A selected Security event query found no Event 4625 despite Logon Success/Failure auditing being enabled; this is inconclusive and does not identify the unique failure cause.
- No DPAPI Protect or Unprotect operation was reached during this attempt.

### Isolated directory ACL readback

The operator separately approved and created only `C:\\ProgramData\\P1A2-DpapiQualification` under the already-existing `C:\\ProgramData` parent. The reported readback confirmed owner `BUILTIN\\Administrators`, a protected DACL, and exactly three explicit, non-inherited Allow ACEs:

1. `NT AUTHORITY\\SYSTEM` — FullControl.
2. `BUILTIN\\Administrators` — FullControl.
3. `NT SERVICE\\MysticOSP1A2SigningBroker` (the exact service SID above) — Modify + Synchronize.

The initial verification false-negative was caused by exact enum equality against `Modify`; .NET returned `Modify, Synchronize`, while `icacls` showed the broker ACE as `(OI)(CI)(M)`. The independent readback confirms the intended ACL. No further ACL change was performed.

### Outstanding qualification gates

The harness has **not** yet been relocated/rebuilt/run from the approved qualification directory. Service startup under the virtual account, CurrentUser DPAPI Protect/Unprotect, same-profile stop/start persistence, profile availability across reboot, different-identity denial, fail-closed profile-loss behavior, ciphertext access isolation, and verification of a synthetic Ed25519 signature by the existing verifier all remain untested.

The first service-start failure is not considered resolved merely because the alternate directory ACL is correct. No production keypair, production DPAPI blob, production keyring/manifest/attestation, production ACL, service/logon-right configuration, named pipe, production signing, or live capture has been provisioned or authorized by this qualification record. P1-A2 remains **OPEN / NOT PASS / PRODUCTION BLOCKED**.


## 13. M2 DPAPI qualification disposition — 2026-12-31

The operator has explicitly deferred the destructive profile/master-key failure tests because no dedicated Windows VM with snapshot/rollback is available.

- **F3 — DPAPI master-key unavailable/reset/corrupt:** DEFERRED.
- **F4 — service profile loss/recreation:** DEFERRED.
- The existing M2 qualification profile and reboot-persistence evidence must remain untouched. No deletion, reset, recreation, or mutation of its DPAPI master-key material is permitted as part of this deferred work.
- The deferral accepts the residual risk for the development environment only. It is not evidence that profile/master-key loss is recoverable or that the broker fails closed under those failure modes.
- The completed basic CurrentUser Protect/Unprotect, service stop/start persistence, and machine reboot persistence results remain PASS as separately recorded qualification evidence.

This deferral does not waive the remaining Supervisor/Worker identity-isolation, ciphertext DACL access-isolation, synthetic Ed25519 signing/verifier integration, or fail-closed behavior checks for errors that can be tested without damaging the preserved profile. It does not authorize production key generation, production ciphertext or trust-artifact creation, production ACL changes, production broker installation/start, named-pipe activation, or production signing.

**Current disposition:** F3/F4 DEFERRED; P1-A2 remains OPEN / NOT PASS / PRODUCTION BLOCKED.


## 14. M2 synthetic DPAPI and Ed25519 integration — 2026-12-31

The isolated qualification harness in `qualification/P1A2.SigningQualification` was built and executed on M2 under the exact virtual service identity `NT SERVICE\\MysticOSP1A2SigningBroker`. The one-shot qualification service was deleted successfully after execution.

### Recorded results

The operator-provided runtime output recorded all of the following as PASS:

- Exact service identity verification.
- DPAPI `CurrentUser` Protect and Unprotect of a synthetic PKCS#8 Ed25519 private key.
- Derived public-key equality after DPAPI round-trip.
- Synthetic deployment-manifest v2 schema and artifact-hash validation using the existing `WindowsDeploymentManifest` implementation.
- Synthetic Ed25519 signing with the restored private key.
- Positive verification using the existing `WindowsEd25519SignatureVerifier.VerifySignedDeploymentManifest` implementation.
- Rejection of a tampered deployment manifest.
- Overall marker: `P1A2_SYNTHETIC_DPAPI_ED25519_QUALIFICATION=PASS`.
- SCM service cleanup: `[SC] DeleteService SUCCESS` and `QUALIFICATION_SERVICE_CLEANUP=PASS`.

Synthetic DPAPI ciphertext SHA-256:
`416CA0C070FEDA6D79460CB7B34B3D933CCCFAB7D265CBC0DDE9B121336B4692`.

The harness preserves synthetic ciphertext and public verification evidence under the unique M2 qualification directory. No production private key, production keyring, production manifest/attestation, production custody ACL, production signing endpoint, or live signing operation was created or activated by this test.

### Scope and remaining acceptance gates

This result qualifies the DPAPI CurrentUser + PKCS#8 + Ed25519 signing/verifier path in one process execution under the selected virtual service identity. It does not by itself qualify:

- Reopening this exact synthetic PKCS#8 ciphertext after a separate service stop/start or machine reboot.
- Supervisor or Worker DPAPI denial under their actual runtime tokens; neither identity was provisioned on M2 during the inventory.
- Runtime ciphertext DACL denial for Supervisor/Worker, or production ciphertext read-only ACL enforcement.
- Production broker service hardening, P1-A2 named-pipe authentication/framing, request authorization, or Supervisor client binding.
- DPAPI profile/master-key failure modes F3/F4, which remain DEFERRED.

The separate earlier generic DPAPI stop/start and reboot persistence qualification remains recorded in §12/§13; it is not substituted for persistence testing of this exact synthetic PKCS#8 signing ciphertext.

No additional identity, logon right, ACL, production key, trust artifact, service, named pipe, or production signing resource is authorized by this execution record.

**Current disposition:** synthetic DPAPI + Ed25519 integration PASS; exact signing-ciphertext restart/reboot persistence and Supervisor/Worker isolation remain unqualified; P1-A2 remains OPEN / NOT PASS / PRODUCTION BLOCKED.


## 15. M2 synthetic signing ciphertext service stop/start persistence — 2026-12-31

The exact synthetic signing ciphertext created by the §14 integration qualification was tested again after the first one-shot qualification service had stopped and been deleted. The operator rebuilt the updated qualification harness, registered the same temporary SCM service name under the same virtual service identity, and invoked the `--service-verify-existing` mode. The second service execution did not generate a new key or overwrite the existing ciphertext.

### Preserved ciphertext identity

- Ciphertext path: `C:\\ProgramData\\P1A2-DpapiQualification\\SigningIntegration-8da978f28b9f4d90aa29cc960e74a090\\synthetic-signing-key.dpapi`.
- File size observed before restart test: 400 bytes.
- SHA-256 before restart test and read back by the second service: `416CA0C070FEDA6D79460CB7B34B3D933CCCFAB7D265CBC0DDE9B121336B4692`.
- The second service compared the current ciphertext hash to the original first-run evidence before attempting DPAPI Unprotect.

### Recorded second-run results

The operator-provided output recorded PASS for every required restart marker:

- Exact service identity: `P1A2_RESTART_QUALIFICATION_IDENTITY=PASS`.
- DPAPI scope: `P1A2_RESTART_DPAPI_SCOPE=CURRENT_USER`.
- Ciphertext identity: `P1A2_RESTART_CIPHERTEXT_HASH_MATCH=PASS`, with the unchanged SHA-256 above.
- DPAPI CurrentUser Unprotect: `P1A2_RESTART_DPAPI_CURRENTUSER_UNPROTECT=PASS`.
- Derived public-key binding to the preserved synthetic keyring: `P1A2_RESTART_PUBLIC_KEY_BINDING=PASS`.
- Reproduction of the original deterministic Ed25519 signature: `P1A2_RESTART_EXISTING_SIGNATURE_REPRODUCTION=PASS`.
- Existing verifier: `P1A2_RESTART_EXISTING_VERIFIER=PASS`.
- Manifest and referenced synthetic artifact hashes: `P1A2_RESTART_MANIFEST_AND_ARTIFACT_HASHES=PASS`.
- Tampered manifest rejection: `P1A2_RESTART_TAMPER_REJECTION=PASS`.
- Overall result: `P1A2_SYNTHETIC_DPAPI_ED25519_RESTART_QUALIFICATION=PASS` and `P1A2_SYNTHETIC_SIGNING_CIPHERTEXT_RESTART=PASS`.
- Temporary SCM service cleanup: `[SC] DeleteService SUCCESS` and `RESTART_QUALIFICATION_SERVICE_CLEANUP=PASS`.

### Scope and remaining acceptance gates

This establishes same-profile DPAPI CurrentUser persistence for the exact synthetic PKCS#8 ciphertext across a separate SCM service stop/delete and re-register/start cycle, and verifies that the restored key recreates the original signature. It is **not** a machine reboot test for this exact signing ciphertext; the earlier §12 reboot test used a separate synthetic DPAPI blob. The service-profile/master-key F3/F4 destructive failure tests remain DEFERRED.

Supervisor and Worker identities remain unprovisioned on M2, so their DPAPI denial and runtime ciphertext access denial remain untested. The qualification ciphertext inherited the temporary directory's DACL; this does not establish the production ciphertext's required protected Read-only broker ACL. Production P1-A2 pipe, broker request authentication, service hardening, host binding, production key custody, trust artifacts and signing remain unqualified and unauthorized by this test.

No production private key, production keyring, production manifest/attestation, production service, named pipe, production ACL, or live signing operation was created or activated.

**Current disposition:** M2 synthetic DPAPI + Ed25519 integration PASS; same-ciphertext service stop/start persistence PASS; exact signing-ciphertext machine reboot persistence, Supervisor/Worker isolation and production broker acceptance remain open; F3/F4 remain DEFERRED; P1-A2 remains OPEN / NOT PASS / PRODUCTION BLOCKED.


## 16. M2 synthetic signing ciphertext machine reboot persistence — 2026-12-31

The exact synthetic signing ciphertext from §14 was tested after an actual M2 Windows machine reboot. The test used the §15 `--service-verify-existing` verification path through the separately committed `--service-verify-reboot` mode, which writes its result to `qualification.reboot.result.txt` without overwriting the initial or service-restart result files. The verification service was registered only for the qualification run under the approved virtual service identity and deleted successfully afterward.

### Reboot and ciphertext identity evidence

- Pre-reboot boot time: `2026-12-31T01:02:29.5000000Z`.
- Post-reboot boot time: `2026-12-31T02:09:34.5000000Z`.
- The changed boot time confirms that the test ran after a machine reboot.
- Existing synthetic ciphertext SHA-256 before reboot, after reboot, and read back by the qualification service: `416CA0C070FEDA6D79460CB7B34B3D933CCCFAB7D265CBC0DDE9B121336B4692`.
- The ciphertext was not regenerated or replaced.

### Recorded post-reboot results

The operator-provided output recorded PASS for all required markers:

- Exact qualification service identity: `P1A2_RESTART_QUALIFICATION_IDENTITY=PASS`.
- DPAPI scope: `P1A2_RESTART_DPAPI_SCOPE=CURRENT_USER`.
- Ciphertext identity: `P1A2_RESTART_CIPHERTEXT_HASH_MATCH=PASS`, with the unchanged SHA-256 above.
- DPAPI CurrentUser Unprotect after reboot: `P1A2_RESTART_DPAPI_CURRENTUSER_UNPROTECT=PASS`.
- Public-key binding to the preserved synthetic keyring: `P1A2_RESTART_PUBLIC_KEY_BINDING=PASS`.
- Reproduction of the original Ed25519 signature: `P1A2_RESTART_EXISTING_SIGNATURE_REPRODUCTION=PASS`.
- Existing verifier: `P1A2_RESTART_EXISTING_VERIFIER=PASS`.
- Manifest and synthetic artifact hashes: `P1A2_RESTART_MANIFEST_AND_ARTIFACT_HASHES=PASS`.
- Tamper rejection: `P1A2_RESTART_TAMPER_REJECTION=PASS`.
- Overall: `P1A2_SYNTHETIC_DPAPI_ED25519_RESTART_QUALIFICATION=PASS` and `P1A2_SYNTHETIC_SIGNING_CIPHERTEXT_REBOOT=PASS`.
- Temporary service cleanup: `[SC] DeleteService SUCCESS` and `REBOOT_QUALIFICATION_SERVICE_CLEANUP=PASS`.

### Scope and remaining acceptance gates

This establishes that the exact synthetic PKCS#8 ciphertext can be unprotected by DPAPI CurrentUser after an actual machine reboot under the same virtual service identity, and that the restored key can reproduce the original Ed25519 signature accepted by the existing Supervisor verifier. Together with §§14–15, the synthetic signing-custody qualification now has positive integration, service stop/start persistence, and machine reboot persistence evidence.

This does not qualify Supervisor or Worker DPAPI denial or filesystem access denial under their actual runtime tokens; neither identity was provisioned during the M2 identity inventory. The synthetic ciphertext remains under the inherited DACL of the approved qualification directory and therefore does not establish the production ciphertext's required protected, broker-Read-only DACL. The P1-A2 named-pipe server/client, caller SID authentication, host binding, production broker implementation/service hardening, production key custody, trust provisioning, and production signing remain unqualified and are not authorized by this result.

F3 (DPAPI master-key unavailable/reset/corrupt) and F4 (service profile loss/recreation) remain DEFERRED as explicitly approved because no dedicated rollback VM snapshot is available. The reboot result does not exercise those destructive failure modes.

No production private key, production ciphertext, production keyring, manifest/attestation, production ACL, production service activation, named pipe, or live signing operation was created or activated by this test.

**Current disposition:** M2 synthetic DPAPI + Ed25519 integration PASS; same-ciphertext service stop/start persistence PASS; same-ciphertext machine reboot persistence PASS; Supervisor/Worker identity and DACL isolation remain unqualified; F3/F4 remain DEFERRED; production broker/protocol acceptance remains open; P1-A2 remains OPEN / NOT PASS / PRODUCTION BLOCKED.


## 17. M2 Supervisor, Worker and Broker identity-boundary qualification — 2026-12-31

The operator-authorized M2 non-production identity-boundary qualification was executed and completed. The tests used the exact virtual service identities for Supervisor and the qualification signing Broker, plus a temporary local standard Worker account. All three probes ran against the same 400-byte synthetic ciphertext copy, without regenerating, replacing, or modifying the ciphertext.

### Qualification harness provenance and startup diagnosis

- The qualification source was taken from GitHub \`main\` commit \`7be9b91c9bec1ea2ebe613bc475e81e93abaf1df\`.
- The pre-existing executable under \`ProbeBin\` had an older command-line contract: it did not accept the required result-file argument. Its invocation printed Usage and returned exit code 2 before entering the service dispatcher. The earlier SCM 1053 was therefore not evidence of a DPAPI or ACL failure.
- A Release \`win-x64\` publish was produced from the pinned \`main\` commit into a separate staging directory. The staging executable accepted the six-argument service-access-probe contract; its SHA-256 was \`2F870D2A2729EBBAE5ED4916F6CB848114D4FCAEBD1DCF69DD6987B2D95C9F40\`.
- The complete publish output was copied to the versioned qualification directory \`ProbeBin-main-7be9b91c\`. All six files were hash-compared with staging and their inherited Read & Execute grants for the Supervisor and Broker service SIDs were verified. The prior \`ProbeBin\` directory was preserved.
- SCM was updated to use the versioned harness executable for the Supervisor probe. The service reached ServiceMain, wrote the qualification result, and subsequently reached STOPPED with zero service exit codes.

### Exact test ciphertext and protected filesystem boundary

The probes used the byte-for-byte synthetic ciphertext copy at:

\`C:\\ProgramData\\P1A2-DpapiQualification\\IdentityBoundary-e7ca1334eab24b55b58340d3a90f3977\\Private\\synthetic-signing-key.dpapi\`

- Observed file size: 400 bytes.
- SHA-256 before, during and after the identity-boundary qualification: \`416CA0C070FEDA6D79460CB7B34B3D933CCCFAB7D265CBC0DDE9B121336B4692\`.
- The file DACL was protected and contained only explicit Allow ACEs for SYSTEM (FullControl), BUILTIN\\Administrators (FullControl), and \`NT SERVICE\\MysticOSP1A2SigningBroker\` (Read + Synchronize). No Supervisor or Worker ACE was present.
- The \`Private\` directory remained separately protected. The Worker received no ACE on the directory or ciphertext file.
- The Supervisor and Worker probes independently tested DPAPI CurrentUser denial using the supplied Base64 ciphertext before testing NTFS read denial against the protected copy. This prevented filesystem denial from being mistaken for DPAPI denial.

### Supervisor probe — PASS

The temporary SCM service ran under \`NT SERVICE\\MysticOSSupervisor\`, SID \`S-1-5-80-1981394911-4285399649-182206739-3858481678-1332187504\`.

The result file \`Results\\supervisor.result.txt\` recorded all required markers as PASS:

- \`P1A2_SUPERVISOR_IDENTITY=PASS\`
- \`P1A2_SUPERVISOR_NON_ADMIN_TOKEN=PASS\`
- \`P1A2_SUPERVISOR_PROFILE_HIVE=PASS\`
- \`P1A2_SUPERVISOR_DPAPI_CURRENTUSER_DENIAL=PASS\`
- \`P1A2_SUPERVISOR_CIPHERTEXT_READ_DENIAL=PASS\`
- \`P1A2_SUPERVISOR_IDENTITY_BOUNDARY_QUALIFICATION=PASS\`

The service was subsequently confirmed STOPPED, PID 0, with \`WIN32_EXIT_CODE=0\` and \`SERVICE_EXIT_CODE=0\`.

### Worker probe — PASS, interactive-token limitation retained

A temporary local account \`MysticLotteryWorker\` was created with SID \`S-1-5-21-3057113196-2164262938-3280137893-1025\`. Its ordinary local group membership was verified as BUILTIN\\Users only; it was not a member of Administrators. The qualification harness was granted Read & Execute only on the versioned harness directory and its files. No Worker ACE was granted on \`Private\` or the protected ciphertext.

The probe was launched as a profile-loaded credential process. Process exit code was 0, and stdout recorded all six required PASS markers:

- \`P1A2_WORKER_IDENTITY=PASS\`
- \`P1A2_WORKER_TOKEN_STANDARD_USER=PASS\`
- \`P1A2_WORKER_PROFILE_HIVE=PASS\`
- \`P1A2_WORKER_DPAPI_CURRENTUSER_DENIAL=PASS\`
- \`P1A2_WORKER_CIPHERTEXT_READ_DENIAL=PASS\`
- \`P1A2_WORKER_IDENTITY_BOUNDARY_QUALIFICATION=PASS\`

\`SeBatchLogonRight\` was not assigned. This was an interactive-style, profile-loaded credential-token test only; it does not establish equivalence with the planned production batch-logon token or qualify that token's complete privilege set.

### Broker positive control — PASS

The positive-control SCM service ran under \`NT SERVICE\\MysticOSP1A2SigningBroker\`, SID \`S-1-5-80-2719026870-3788600288-1021925581-2228726692-3149409368\`, using the existing loaded Broker profile.

The result file \`Results\\broker.result.txt\` recorded all required markers as PASS:

- \`P1A2_BROKER_IDENTITY=PASS\`
- \`P1A2_BROKER_NON_ADMIN_TOKEN=PASS\`
- \`P1A2_BROKER_PROFILE_HIVE=PASS\`
- \`P1A2_BROKER_DPAPI_CURRENTUSER_UNPROTECT=PASS\`
- \`P1A2_BROKER_CIPHERTEXT_READ=PASS\`
- \`P1A2_BROKER_IDENTITY_BOUNDARY_QUALIFICATION=PASS\`

The Broker successfully unprotected the same hash-pinned ciphertext with DPAPI CurrentUser and read the protected ciphertext copy with the expected SHA-256. The temporary Broker service subsequently reached STOPPED with zero service exit codes.

### Cleanup and final preservation audit — PASS

- Temporary \`MysticOSSupervisor\` SCM service: deleted; final service query confirmed it was absent.
- Temporary \`MysticOSP1A2SigningBroker\` positive-control SCM service: deleted; service deletion was confirmed.
- Temporary \`MysticLotteryWorker\` local account: removed.
- Worker profile: observed \`Loaded=False\` and \`Special=False\` before removal; final query confirmed the profile was absent.
- Worker Read & Execute ACEs on the versioned harness: removed. The versioned harness directory DACL was verified to match the preserved original \`ProbeBin\` directory DACL; all seven harness paths were checked for residual Worker ACEs.
- Temporary Broker Modify ACE on \`Results\`: removed. Existing SYSTEM, Administrators and Supervisor Results ACEs were preserved.
- Broker profile: preserved and remained loaded. It was not deleted, reset, recreated, or modified.
- Original synthetic ciphertext and the identity-boundary copy: preserved; the copy remained 400 bytes with the exact SHA-256 above.
- Existing §§14–16 signing, service-restart and machine-reboot evidence: preserved. The old and versioned harness directories were retained for audit; no production artifact was installed.
- Final operator audit recorded \`P1A2_TEMPORARY_PRINCIPALS_ABSENT=PASS\`, \`P1A2_VERSIONED_BIN_ACL_RESTORED=PASS\`, \`P1A2_CIPHERTEXT_PRESERVED=PASS\`, \`P1A2_SUPERVISOR_EVIDENCE_PRESERVED=PASS\`, \`P1A2_BROKER_PROFILE_PRESERVED=PASS\`, and \`P1A2_IDENTITY_BOUNDARY_FINAL_AUDIT=PASS\`. Broker positive-control cleanup separately recorded \`P1A2_IDENTITY_BOUNDARY_CLEANUP_COMPLETE=PASS\`.

### Scope, limitations and disposition

This execution qualifies the M2 non-production identity boundary for the tested principals and protected synthetic ciphertext copy:

- Supervisor: DPAPI CurrentUser denial and NTFS ciphertext read denial — PASS.
- Worker: DPAPI CurrentUser denial and NTFS ciphertext read denial — PASS for the tested interactive-style profile-loaded token.
- Broker: DPAPI CurrentUser Unprotect and NTFS ciphertext read — PASS.

It does **not** qualify the production Worker batch-logon token, \`SeBatchLogonRight\` policy, its full privilege/group set, production broker service hardening or lifecycle, the P1-A2 named-pipe server/client, caller SID authentication, host binding, production key custody or trust provisioning, or production signing. F3 (DPAPI master-key unavailable/reset/corrupt) and F4 (service profile loss/recreation) remain DEFERRED. The M2 protected ciphertext copy is qualification evidence only; it is not the production custody file or production DACL acceptance.

No production keypair, production ciphertext, production keyring, production manifest/attestation, production ACL, production service activation, named pipe, or live signing operation was created or activated by this qualification.

**Current disposition:** M2 Supervisor/Worker denial and Broker positive-control identity-boundary qualification PASS, with the Worker interactive-token limitation recorded; synthetic DPAPI + Ed25519 integration and same-ciphertext service stop/start and machine reboot persistence remain PASS as §§14–16; F3/F4 remain DEFERRED; production broker/protocol/host-binding/key-custody acceptance remains open; P1-A2 remains OPEN / NOT PASS / PRODUCTION BLOCKED.


## 18. M2 production ciphertext file DACL baseline — approved

**Decision date:** 2026-12-31  
**Approval:** The operator approved the exact file-DACL ACE set observed in the §17 non-production identity-boundary qualification as the M2 production ciphertext file baseline.

The production ciphertext file must have a protected DACL containing exactly these explicit Allow ACEs:

| Principal | SID | Rights |
|---|---|---|
| `NT AUTHORITY\\SYSTEM` | `S-1-5-18` | FullControl |
| `BUILTIN\\Administrators` | `S-1-5-32-544` | FullControl |
| `NT SERVICE\\MysticOSP1A2SigningBroker` | `S-1-5-80-2719026870-3788600288-1021925581-2228726692-3149409368` | Read + Synchronize |

No other ACE is permitted. In particular, Supervisor, Worker, interactive users, BUILTIN\\Users, and broad authenticated-user principals receive no access. The DACL must be protected; inherited ACEs are not permitted.

### Explicitly unresolved; not covered by this approval

- **Ciphertext file owner SID:** must be separately specified and approved before production provisioning or reader acceptance. Do not infer it from the qualification file or directory owner.
- **Private directory owner and DACL:** separate from the file DACL; not approved by this decision.
- **Custody root and intermediate directory ACLs:** require their own host-specific specification and approval.
- **Production path leaf and production artifact existence:** remain separate implementation/provisioning prerequisites.

This approval establishes the M2 production ciphertext **file ACE baseline only**. It does not authorize creating production directories or ciphertext, changing any ACL, provisioning a production key or ciphertext, installing/starting the broker service, activating the named pipe, signing production manifests, or activating deployment.

The §17 DACL is qualification evidence supporting this approved ACE baseline; it is not evidence that the production file or its parent directories exist or already comply. Reader enforcement must compare the opened file's owner and complete security descriptor against the separately approved exact policy and fail closed on any deviation.

**Disposition:** M2 production ciphertext file ACE baseline approved; owner SID and directory policies remain unresolved; P1-A2 remains OPEN / NOT PASS / PRODUCTION BLOCKED.

### 18.1 M2 production ciphertext file owner — approved

The exact owner SID for the production ciphertext file
`T:\\MysticOS-KeyCustody\\Private\\m2-deployment-ed25519.dpapi`
is approved as:

- `BUILTIN\\Administrators` — SID `S-1-5-32-544`.

This owner approval applies only to the ciphertext file. It does not approve
the owner or DACL of the private directory, custody root, or any intermediate
directory. It does not authorize creating the production artifact or changing
any host ACL. Production provisioning remains a separate controlled operation
and must apply the approved owner and §18 protected DACL exactly.

### 18.2 M2 production Private directory owner and DACL — approved

The operator approved the following policy for the production private
directory `T:\\MysticOS-KeyCustody\\Private` only.

- Owner: `BUILTIN\\Administrators` — SID `S-1-5-32-544`.
- DACL: protected; explicit Allow ACEs only; no inherited ACEs.
- `NT AUTHORITY\\SYSTEM` — SID `S-1-5-18`: `FullControl`.
- `BUILTIN\\Administrators` — SID `S-1-5-32-544`: `FullControl`.
- `NT SERVICE\\MysticOSP1A2SigningBroker` — SID
  `S-1-5-80-2719026870-3788600288-1021925581-2228726692-3149409368`:
  `ReadAndExecute` on this directory.
- No ACE for Supervisor, Worker, BUILTIN\\Users, interactive users, or
  broad authenticated-user principals.

This directory policy is separate from the ciphertext file's exact protected
DACL and owner approved in §§18 and 18.1. It does not approve the custody root
or any intermediate directory ACL/owner, nor does it authorize creating
production directories or artifacts, changing host ACLs, installing or
starting services, activating the pipe, or production signing. Provisioning
and reader acceptance must validate the complete security descriptor of each
object against its own approved policy and fail closed on deviation.

### 18.3 M2 production custody root owner and DACL — approved

The operator approved the following policy for the M2 custody root
`T:\\MysticOS-KeyCustody` only.

- Owner: `BUILTIN\\Administrators` — SID `S-1-5-32-544`.
- DACL: protected; explicit Allow ACEs only; no inherited ACEs.
- `NT AUTHORITY\\SYSTEM` — SID `S-1-5-18`: `FullControl`.
- `BUILTIN\\Administrators` — SID `S-1-5-32-544`: `FullControl`.
- `NT SERVICE\\MysticOSP1A2SigningBroker` — SID
  `S-1-5-80-2719026870-3788600288-1021925581-2228726692-3149409368`:
  directory traverse/execute only; no ListDirectory, create, write, delete,
  or child-object management rights.
- No ACE for Supervisor, Worker, BUILTIN\\Users, interactive users, or
  broad authenticated-user principals.

This policy applies only to the custody root. It does not change the volume
root `T:\\`, and it does not replace the separately approved protected
security descriptors for the `Private` directory and ciphertext file in
§§18–18.2. The root DACL must not be inherited by those child objects.

This approval does not authorize creating the root or changing host ACLs.
Production provisioning must verify the exact owner and complete protected
security descriptor for each object independently and fail closed on deviation.



## 18.4 M2 Dev-Local storage and parent-path risk waiver — accepted

**Decision date:** 2026-12-31  
**Approval:** The operator explicitly accepts the following deviations for the current M2 Dev-Local environment only.

1. The requirement for a physical disk independent of the boot/system disk is waived. The existing single physical Disk 0 (KIOXIA NVMe) may host the M2 development custody directory on volume `T:`.
2. The existing `T:\` volume-root DACL will not be modified as part of this waiver.
3. The observed direct `Authenticated Users` Modify grant on `T:\` and its potential to permit deletion of a child custody directory through parent `DELETE_CHILD` access are accepted as a Dev-Local residual risk. A protected child DACL does not remove this parent-path risk.
4. The waiver is not a production security acceptance, does not qualify the storage device or parent path for production, and must not be represented as `PRODUCTION PASS`.

### Provisioning constraints retained

- Keep the already pinned M2 custody root `T:\\MysticOS-KeyCustody`; do not silently change it to `T:\\MysticOS-Custody`. Any path change requires a separate source/configuration change and review.
- Preserve the separately approved owner and protected DACL baselines in §§18–18.3 for the custody root, `Private` directory and ciphertext file.
- Preserve the approved minimum Broker access in §§18.2–18.3. The waiver does not remove the Broker's required directory traversal/read access and does not authorize broad user, Supervisor or Worker access.
- Do not modify the `T:\` volume-root owner or DACL.
- This decision records acceptance of the parent-delete residual risk; it does not itself authorize directory creation, ACL mutation, key generation, ciphertext/keyring creation, service installation/start, pipe activation, production signing or deployment activation.
- Before provisioning, the operator must still explicitly authorize the specific host-side provisioning operation and its exact target objects.

**Disposition:** M2 single-disk and parent-path deletion risks accepted as Dev-Local waivers only. Production remains blocked; P1-A2 remains OPEN / NOT PASS / PRODUCTION BLOCKED.


## 19. M2 Worker batch-logon identity-boundary qualification — PASS

**Execution date:** 2027-01-01

The separately authorized temporary Worker qualification was executed using the Windows Task Scheduler with Password logon and Limited run level. The task XML records `<LogonType>Password</LogonType>`; the corresponding Security Event 4624 records the Worker SID with Logon Type 4. The task completed with LastTaskResult 0.

### Worker token and identity evidence

The temporary local account `MysticLotteryWorker` used SID
`S-1-5-21-3057113196-2164262938-3280137893-1026`. The observed token was a standard user token: member of BUILTIN\\Users and not Administrators. The observed privilege set was:

- `SeShutdownPrivilege`: Disabled
- `SeChangeNotifyPrivilege`: Enabled
- `SeUndockPrivilege`: Disabled
- `SeIncreaseWorkingSetPrivilege`: Disabled
- `SeTimeZonePrivilege`: Disabled

The Worker profile hive was loaded during the probe. The existing `--worker-access-probe` execution produced all six required PASS markers:

- `P1A2_WORKER_IDENTITY=PASS`
- `P1A2_WORKER_TOKEN_STANDARD_USER=PASS`
- `P1A2_WORKER_PROFILE_HIVE=PASS`
- `P1A2_WORKER_DPAPI_CURRENTUSER_DENIAL=PASS`
- `P1A2_WORKER_CIPHERTEXT_READ_DENIAL=PASS`
- `P1A2_WORKER_IDENTITY_BOUNDARY_QUALIFICATION=PASS`

The process exit code was 0; stderr was empty. This proves the tested temporary Batch Logon token's identity and the two tested denial boundaries for this qualification run. It does not establish production Worker provisioning or qualify other Windows policy dimensions not explicitly tested.

### Preserved evidence and integrity

Evidence directory:
`C:\\ProgramData\\P1A2-DpapiQualification\\IdentityBoundary-e7ca1334eab24b55b58340d3a90f3977\\Results`

The six-file manifest is `Worker-Qualification-SHA256.txt`; its SHA-256 is:

`40C53C1A7B18F32B99DEFE1788C51AD6335E84623CC3269D97DD56699149760C`

The operator re-hashed all six manifest entries and confirmed exact matches:

| Evidence | SHA-256 |
|---|---|
| `Worker-Probe-stdout.txt` | `8826BC6251DFD34CA57E1742185327FF1356040CDED1E4D2071E98462E62E63E` |
| `Worker-Probe-stderr.txt` | `E3B0C44298FC1C149AFBF4C8996FB92427AE41E4649B934CA495991B7852B855` |
| `Worker-Probe-exit.txt` | `5FECEB66FFC86F38D952786C6D696C79C2DBC239DD4E91B46729D73A27FB57E9` |
| `ScheduledTask.xml` | `9F1621249A0CB248726F792CB4E7DFDE1A9E0B1E93E9851488A5BDB2D801D426` |
| `Worker-LogonType4-4624.xml` | `C3DBAB911FF36DFABB59434C100A3956F496629DBC0CF5F0E49E386AF0305023` |
| `Qualification-Metadata.txt` | `900F4A7E14E8A10AC0860073DD5FD967F5270CBD515121D06C71C60A6CD56264` |

### Cleanup and restoration

The temporary Scheduled Task was unregistered. The temporary Worker account and its profile were removed after Windows unloaded both the user and Classes registry hives. Final checks confirmed the task, account, SID, profile and profile directory were absent. The temporary credential variable was cleared from the qualification PowerShell session; this is not a claim of guaranteed physical memory zeroization.

The original `SeBatchLogonRight` assignment was restored and verified as exactly the baseline Administrators, Backup Operators and Performance Log Users SIDs. `SeDenyBatchLogonRight` remained empty. The captured Parent, Root and Harness ACL SDDL values were restored and compared exactly with their baselines. The original private directory and ciphertext were not modified. Qualification evidence and Broker/Supervisor result artifacts were retained.

### Evidence access limitation and boundary

The operator could not read `broker.result.txt` or `supervisor.result.txt` from the Results directory because Windows returned Access Denied. Their existence and prior recorded sizes do not establish their contents or qualification outcomes. No ACL or owner change was made to bypass this restriction. This Worker execution record therefore does not claim a new Broker or Supervisor qualification result.

### Result-file DACL root cause — identified

A source review of `ui/command-center/tools/mystic-lottery-evidence-capture/qualification/P1A2.SigningQualification/IdentityBoundaryQualification.cs` on `main` confirms that `IdentityBoundaryService.WriteResult()` creates the result file with `FileStream(resultPath, FileMode.CreateNew, FileAccess.Write, FileShare.Read)` and supplies no explicit security descriptor or subsequent file-ACL assignment. The live `Results` directory DACL was protected and contained only non-inheritable FullControl Allow ACEs for SYSTEM (`S-1-5-18`) and BUILTIN\\Administrators (`S-1-5-32-544`). The two created result files were observed with zero access rules and SDDL ending in `D:AI`, i.e. a present but empty DACL.

The observed file owners match the service identities selected by the qualification source: Broker (`NT SERVICE\\MysticOSP1A2SigningBroker`) and Supervisor (`NT SERVICE\\MysticOSSupervisor`). The service can write through the handle returned during file creation; after that handle closes, the empty file DACL explains why subsequent reads are denied. The same writer persists both successful marker lists and failure diagnostics. Therefore, file existence, owner SID, file size, service stop state, or the writer's source code do not establish whether either run passed.

No existing result file, owner, DACL, service, or qualification artifact was modified to recover its contents. The original files remain preserved but unreadable.

### Approved result-evidence ACL remediation — source and runtime qualification PASS

The operator approved a qualification-only two-stage result-evidence policy on 2027-01-01. The implementation is committed on `main` in the qualification harness:

- `--prepare-identity-results <qualification-directory>` creates a separate `Results-v2` tree using explicit security descriptors at directory creation. The root gives SYSTEM and Administrators FullControl and each service SID Traverse only. Each role directory gives SYSTEM and Administrators FullControl and only its matching service SID Traverse + CreateFiles. The protected Private directory and original Results directory are not changed.
- Broker and Supervisor write only to their fixed role-specific result paths. `CreateFileW` receives an explicit file security descriptor at creation: the matching service SID owns the file; SYSTEM and Administrators receive FullControl; the matching service receives FILE_GENERIC_WRITE (`0x00120116`) without ReadData. An Owner Rights (`OW`) ACE replaces the owner's implicit READ_CONTROL/WRITE_DAC grant with the explicitly listed Write mask. FILE_GENERIC_WRITE includes READ_CONTROL but excludes WRITE_DAC, so the service owner cannot change the DACL. The other service and Worker receive no file ACE.
- `--seal-identity-results <qualification-directory>` requires both SCM services to exist and be STOPPED. It preflights the two directory policies and both exact pre-seal-or-already-sealed file descriptors before mutation. It then sets each result file owner to BUILTIN\\Administrators and the protected DACL to exactly SYSTEM + Administrators FullControl, verifies the resulting descriptors, hashes both files, and writes `Results-v2\\sealed-results.sha256` with the same SYSTEM/Administrators-only policy. The operation is resumable after a partial seal and fails closed on unexpected descriptors.
- The README records the required order: prepare the new tree; run each temporary service against its separate result path; stop both services; seal and hash the evidence; only then remove temporary SCM registrations. The seal marker proves descriptor sealing and hashing only. PASS/FAIL service markers must still be read and evaluated separately.
- The original `Results\\broker.result.txt` and `Results\\supervisor.result.txt` are not overwritten, repaired, deleted, or used as input to this workflow.

The implementation and the approved M2 qualification execution are complete for the tested result-evidence workflow. On 2027-01-01, the .NET 8 Windows Release build completed with 0 warnings and 0 errors; live Results-v2 preparation, Broker and Supervisor result creation, post-stop seal, external hash-manifest comparison, and final DACL/owner checks all returned PASS. Both temporary SCM registrations were deleted after seal, both service profiles were preserved, and the original Results directory and sealed Results-v2 evidence were retained. Detailed runtime evidence and exact SHA-256 values are recorded in §21.

The test establishes that each tested service can create and write only its role-specific result file under the explicit creation-time security descriptor, and that Administrators can read and seal the result after both services stop. The observed opposite-service and Worker exclusions are established by the explicit DACLs and role-scoped directories; no live negative-read attempt was executed under the opposite service or Worker identity during this rerun. Do not represent those negative access checks as runtime-tested in this execution.

No production custody ACL, production key, production service, named pipe, or deployment state was changed or authorized by this remediation.

This qualification does not prove production key custody, production signing, production service installation/start, named-pipe authentication, deployment activation, or production acceptance.

### Separate sealed-evidence read-denial probe — interactive credential token — PASS

After the Batch Logon qualification above, a separate qualification-only process was launched under a newly created temporary local `MysticLotteryWorker` account using credential-based process creation with `LoadUserProfile=True`. This was an interactive credential process token; it was **not** a Task Scheduler Password-logon task and does not replace or extend the Batch Logon evidence above.

- Temporary Worker SID: `S-1-5-21-3057113196-2164262938-3280137893-1029`.
- Membership check: BUILTIN\\Users present; Administrators absent.
- The loaded-profile Worker process attempted to read the sealed `Results-v2\\Broker\\broker.result.txt` and `Results-v2\\Supervisor\\supervisor.result.txt` files.
- Both read attempts returned the expected Windows Access Denied result, and the process emitted:
  - `P1A2_WORKER_BROKER_EVIDENCE_READ_DENIAL=PASS`
  - `P1A2_WORKER_SUPERVISOR_EVIDENCE_READ_DENIAL=PASS`
  - `P1A2_WORKER_SEALED_EVIDENCE_NEGATIVE_READ=PASS`
- The operator wrapper reported `WORKER_TEMP_ACCOUNT_CLEANUP=PASS` and `P1A2_WORKER_PROBE_AND_CLEANUP=PASS`. The temporary account was removed; no production identity, user-right assignment, ACL, sealed evidence, or profile belonging to Broker/Supervisor was changed.

This additional run proves only the two sealed-evidence read denials for the exact temporary interactive Worker token. It does not qualify the production Worker token, the Batch Logon token's sealed-evidence access, or the complete production privilege set. The separate Batch Logon result above remains scoped to its own six markers and preserved evidence.

**Worker batch-logon qualification disposition:** PASS for the exact tested identity-boundary checks and preserved evidence above. Overall P1-A2 remains OPEN / NOT PASS / PRODUCTION BLOCKED.

## 20. M1 Windows USER32 initialization Stage 2 — build PASS; runtime NOT RUN

**Date:** 2026-12-31

Stage 1 remains CLOSED with the previously recorded one-shot runtime PASS. Stage 1 proved the suspended child launch, Job admission, explicit launch desktop, unchanged window-object security descriptor, exact suspended-process termination and Job fence. It did not test USER32 DLL initialization.

Stage 2 source was added to the Windows Supervisor and a standalone x64 .NET 8 probe was published. Stage 2 is intended to resume one restricted-Worker child process, observe USER32 initialization and the child's Window Station/Desktop association, then enforce exact process termination and Job accounting. This is a separate runtime operation and has **not** been authorized or invoked.

### Source and build evidence

- Stage 2 implementation and probe source were present on GitHub `main` at commit `a4e6c72a830cc108daf9eeb02d9ffa628fc4c2e1`.
- M1 fast-forwarded to that commit and built the Windows Supervisor Release configuration: **0 warnings, 0 errors**.
- The standalone `WindowsUser32InitProbe` Release `win-x64` publish completed successfully.
- Probe path: `C:\\Users\\Admin\\AppData\\Local\\Temp\\MysticOS-Stage2-Build-a4e6c72\\probe\\publish\\WindowsUser32InitProbe.exe`.
- Probe SHA-256: `0B9E309D621C58B90F1E9B2C775FDDE5936E271C3126F66505A6BC778ABF1720`.
- The installed `MysticOS.WindowsSupervisor.exe` SHA-256 was unchanged across the build/publish operation; the `MysticOSSupervisor` service remained STOPPED.
- The Stage 2 orchestrator was then amended to add a Worker-token DACL preflight before child launch. The implementation duplicates the already-acquired Worker primary token as an impersonation token and calls Windows `AccessCheck` for directory traverse along the probe's parent path and file read/execute rights. The path/file reparse-point checks remain fail-closed.
- The DACL preflight change was committed on `main` as `78b6c5b4768e490f57cfeb9670cbaf74f09e4d07`. The Windows Supervisor Release build on M1 at this exact commit succeeded with **0 warnings, 0 errors**.
- The second build used a separate TEMP output directory. The installed service binary remained unchanged and the service remained STOPPED.

### Evidence boundary and unresolved checks

- The successful build proves the DACL preflight code compiles; it does **not** prove the Worker token is actually granted access to the published probe. The new AccessCheck has not yet been executed on M1.
- The preflight checks DACL authorization only. It does not evaluate mandatory integrity control (MIC), application-control policy, loader dependencies, or guarantee that process creation and USER32 initialization will succeed.
- The published probe is under the interactive `Admin` user's TEMP directory. Worker access must be established by the implemented preflight; it must not be inferred from Supervisor access.
- No ACL, owner, service configuration, credential, or user-right assignment was changed by these build operations.
- No Stage 2 diagnostic command was invoked; no child process was created or resumed; no USER32 initialization result or child Window Station/Desktop observation exists.
- `MysticOSSupervisor` remained STOPPED and the installed service binary was not replaced.

### Next gate and disposition

Before any Stage 2 runtime, review the DACL preflight semantics and determine whether a separate read-only MIC/path qualification is required. Then obtain explicit operator approval for exactly one Stage 2 runtime invocation. A DACL denial or preflight error must fail closed before child creation. Do not alter ACLs to make the probe accessible as part of this diagnostic.

**Current Stage 2 disposition:** source committed; Supervisor build PASS; probe publish PASS; DACL preflight build PASS but not yet executed; MIC NOT EVALUATED; runtime NOT RUN. Stage 1 CLOSED. P1-A2 remains OPEN / NOT PASS / PRODUCTION BLOCKED.

## 21. M2 qualification result-evidence ACL remediation and service requalification — PASS

**Execution date:** 2027-01-01  
**Scope:** Qualification-only result-file creation, evidence sealing, and the two M2 service identity-boundary probes. This does not provision or qualify a production signing broker.

### Source and build

- The qualification implementation is committed on main. The CreateDirectoryW P/Invoke declaration was corrected to import from kernel32.dll, not advapi32.dll, in commit 719d2d6a62201a084837a8207e015e9e99c335d9.
- The Release build on M2 completed successfully: 0 warnings, 0 errors. The subsequent prepare-identity-results invocation reported P1A2_IDENTITY_RESULT_DIRECTORIES=PASS, P1A2_IDENTITY_RESULT_DACL_POLICY=PASS, and P1A2_IDENTITY_RESULT_PREPARATION=PASS.
- The new tree was created at C:\ProgramData\P1A2-DpapiQualification\IdentityBoundary-e7ca1334eab24b55b58340d3a90f3977\Results-v2. The original Results directory was not modified.

### Exact test input

Both service probes used the existing qualification-only protected copy Private\synthetic-signing-key.dpapi:

- Length: 400 bytes.
- SHA-256: 416CA0C070FEDA6D79460CB7B34B3D933CCCFAB7D265CBC0DDE9B121336B4692.
- The input ciphertext was not regenerated, rewritten, moved, or reprotected. The harness independently validated the supplied ciphertext Base64 against this SHA-256 before the DPAPI and NTFS checks.

### Results-v2 directory security

The three directories were created with explicit protected security descriptors and verified by the harness and operator:

- Results-v2: SYSTEM and BUILTIN\Administrators FullControl; Broker and Supervisor service SIDs receive Traverse only.
- Results-v2\Broker: SYSTEM and BUILTIN\Administrators FullControl; only the Broker service SID receives Traverse + CreateFiles.
- Results-v2\Supervisor: SYSTEM and BUILTIN\Administrators FullControl; only the Supervisor service SID receives Traverse + CreateFiles.
- All three directories reported ProtectedDacl=True and owner BUILTIN\Administrators. No Worker or cross-service ACE was granted.

### Broker service probe — PASS

The temporary SCM registration used NT SERVICE\MysticOSP1A2SigningBroker, Manual start, and unrestricted service SID type. It was observed STOPPED before the probe and returned to STOPPED after execution with WIN32_EXIT_CODE=0 and SERVICE_EXIT_CODE=0.

The new file Results-v2\Broker\broker.result.txt recorded all six markers:

- P1A2_BROKER_IDENTITY=PASS
- P1A2_BROKER_NON_ADMIN_TOKEN=PASS
- P1A2_BROKER_PROFILE_HIVE=PASS
- P1A2_BROKER_DPAPI_CURRENTUSER_UNPROTECT=PASS
- P1A2_BROKER_CIPHERTEXT_READ=PASS
- P1A2_BROKER_IDENTITY_BOUNDARY_QUALIFICATION=PASS

Before sealing, its owner was the Broker service SID and its protected DACL contained SYSTEM and Administrators FullControl plus the matching service's FILE_GENERIC_WRITE ACE and an OWNER RIGHTS ACE with the same bounded write mask. No Supervisor or Worker ACE was present.

### Supervisor service probe — PASS

The temporary SCM registration used NT SERVICE\MysticOSSupervisor, Manual start, and unrestricted service SID type. It was observed STOPPED before the probe and returned to STOPPED after execution with WIN32_EXIT_CODE=0 and SERVICE_EXIT_CODE=0.

The new file Results-v2\Supervisor\supervisor.result.txt recorded all six markers:

- P1A2_SUPERVISOR_IDENTITY=PASS
- P1A2_SUPERVISOR_NON_ADMIN_TOKEN=PASS
- P1A2_SUPERVISOR_PROFILE_HIVE=PASS
- P1A2_SUPERVISOR_DPAPI_CURRENTUSER_DENIAL=PASS
- P1A2_SUPERVISOR_CIPHERTEXT_READ_DENIAL=PASS
- P1A2_SUPERVISOR_IDENTITY_BOUNDARY_QUALIFICATION=PASS

Before sealing, its owner was the Supervisor service SID and its protected DACL contained SYSTEM and Administrators FullControl plus the matching service's FILE_GENERIC_WRITE ACE and an OWNER RIGHTS ACE with the same bounded write mask. No Broker or Worker ACE was present.

### Post-stop seal and evidence integrity — PASS

After both services had reached STOPPED with zero exit codes, the seal-identity-results command reported:

- P1A2_IDENTITY_RESULT_FILES_SEALED=PASS
- P1A2_IDENTITY_RESULT_HASH_MANIFEST=PASS
- P1A2_IDENTITY_RESULT_SEAL=PASS

The operator independently compared both file hashes against Results-v2\sealed-results.sha256 and verified each sealed file's owner, protected-DACL flag, and ACE count:

| Sealed evidence | SHA-256 |
|---|---|
| Broker\broker.result.txt | CCD84CDE93A315A7235B2678409F9D7E1BACB3FAE0A9F28E813FFFA5DA969477 |
| Supervisor\supervisor.result.txt | 521D9B23E3F6722BCAFC1339724FD8C80C8647D8C0CC3032E7FE33E9F01B0C49 |

Both sealed files had owner BUILTIN\Administrators, AreAccessRulesProtected=True, and exactly two explicit Allow ACEs: SYSTEM FullControl and BUILTIN\Administrators FullControl. The manifest entries exactly matched the independently computed SHA-256 values.

### Cleanup and preservation — PASS

- Both temporary SCM services were STOPPED before deletion. sc.exe delete returned DeleteService SUCCESS for Broker and Supervisor.
- Final SCM and service-registry checks confirmed both registrations absent.
- The pre/post service-profile comparison matched. Both the Broker and Supervisor service profiles were preserved; neither profile was deleted or reset.
- The original Results directory remained present and unchanged. Results-v2, both sealed result files, and the SHA-256 manifest were retained.
- The tested ciphertext and protected Private directory were not modified.

The operator final audit returned P1A2_IDENTITY_BOUNDARY_CLEANUP=PASS, with TemporaryServicesAbsent=True, BrokerProfilePreserved=True, SupervisorProfilePreserved=True, SealedEvidenceHashesVerified=True, SealedFileDaclsVerified=True, OldResultsDirectoryPreserved=True, and ResultsV2Preserved=True.

### Live opposing-identity sealed-evidence read-denial probes — PASS

After sealing and independently verifying the Results-v2 SHA-256 manifest and file DACLs, the operator ran separate read-denial probes under the three identities:

- Broker identity attempting to read the sealed Supervisor result: actual Windows Access Denied; `P1A2_BROKER_SEALED_EVIDENCE_NEGATIVE_READ=PASS`.
- Supervisor identity attempting to read the sealed Broker result: actual Windows Access Denied; `P1A2_SUPERVISOR_SEALED_EVIDENCE_NEGATIVE_READ=PASS`.
- Temporary standard-user Worker identity attempting to read both sealed results: both attempts returned actual Windows Access Denied; `P1A2_WORKER_BROKER_EVIDENCE_READ_DENIAL=PASS`, `P1A2_WORKER_SUPERVISOR_EVIDENCE_READ_DENIAL=PASS`, and `P1A2_WORKER_SEALED_EVIDENCE_NEGATIVE_READ=PASS`.

The Worker run used a temporary local account with SID `S-1-5-21-3057113196-2164262938-3280137893-1029`, confirmed BUILTIN\\Users membership and no Administrators membership, and launched the probe with a loaded user profile. The wrapper reported `WORKER_TEMP_ACCOUNT_CLEANUP=PASS` and `P1A2_WORKER_PROBE_AND_CLEANUP=PASS`; the temporary account was removed. This was a credential-based interactive process token, not a Batch Logon task. It is a distinct test from the Batch Logon qualification recorded in §19.

The sealed files, hash manifest, file owners and protected DACLs were not changed by the negative-read probes. No ACL was loosened to run them. These live checks supplement the role-specific DACL inspection; they do not qualify production service or Worker tokens.

### Scope and disposition

This qualification establishes the tested M2 Broker and Supervisor identity, non-administrator token, loaded profile, DPAPI CurrentUser behavior, protected-ciphertext read boundary, result-file creation under the approved explicit ACL, post-stop sealing, evidence hashes, temporary-service cleanup, and the three live sealed-evidence negative-read checks for the exact tested identities.

The result-evidence sealing workflow and negative-read probes are qualification-only. They do not establish production broker lifecycle, P1-A2 named-pipe authentication, host binding, production key custody/trust provisioning, production signing, deployment activation, or production acceptance. F3/F4 remain DEFERRED. The separate Worker Batch Logon qualification in §19 remains limited to its exact tested identity-boundary checks; the interactive Worker run above does not replace or extend it.

**M2 result-evidence ACL remediation, Broker/Supervisor requalification, and sealed-evidence negative-read disposition:** PASS for the exact executions and evidence above. Overall P1-A2 remains OPEN / NOT PASS / PRODUCTION BLOCKED.



## 22. M2 USER32 Stage 2 probe republish — publish PASS; runtime NOT RUN

**Execution date:** 2027-01-01. The operator-designated M2 environment synchronized `main` by fast-forward to `318bb0bf586ec4f0a3d01db906a9a3b5634d1db8` and published the standalone `windows-user32-init-probe` project successfully. The resulting M2 TEMP artifact is:

- Path: `C:\\Users\\PC\\AppData\\Local\\Temp\\MysticOS-Stage2-ReadOnlyMetadata-6ed050ec28fe4e7a90ff45b1f5aaa418\\WindowsUser32InitProbe.exe`
- SHA-256: `640E24A5AB66FEE7E2EA8FFABA362D9D2470473CA32EF78383E715AA41096684`
- Markers: `P1A2_STAGE2_PROBE_PUBLISH=PASS`; `USER32_RUNTIME=NOT_RUN; CHILD_CREATED=NO`.

The preceding M2 service inventory reported `MysticOSSupervisor` as NOT_INSTALLED. The previous metadata attempt failed because the old M1-specific TEMP artifact under `C:\\Users\\Admin\\AppData\\Local\\Temp\\MysticOS-Stage2-Build-a4e6c72` was absent. The fresh M2 publish resolves only the missing-artifact input; it does not establish DACL access, MIC, Worker effective access, or USER32 initialization.

No Supervisor service was installed or started; no child was created; no ACL, account, credential, user-right assignment, or production deployment state was changed. The exact M2 checkpoint and next read-only gates are recorded in [P1_A2_M2_USER32_STAGE2_PROBE_PUBLISH_2027-01-01.md](./P1_A2_M2_USER32_STAGE2_PROBE_PUBLISH_2027-01-01.md).

**M2 Stage 2 disposition:** probe publish PASS only; DACL/MIC and restricted Worker-token AccessCheck pending; runtime NOT RUN. Overall P1-A2 remains OPEN / NOT PASS / PRODUCTION BLOCKED.


## 23. M2 operational path registry — required handoff reference

The canonical P1-A2 M2 path inventory is [P1_A2_M2_PATH_REGISTRY_2027-01-01.md](./P1_A2_M2_PATH_REGISTRY_2027-01-01.md). It records the current M2 checkout root and source/project paths, the exact USER32 probe publish path/hash, M2 profile and TEMP directories, retained qualification ciphertext and Results/Results-v2 evidence paths, and the approved M2 production custody/Trust paths with their provisioning status.

**Handoff rule:** read the registry before proposing commands or asking for path details. Do not ask the operator to repeat a path already captured. Keep observed paths separate from approved design-only paths and historical locations. The old `T:\MysticOs Máy 2\ui\command-center` workspace is historical for the 2026-12-28 XSMB task; the 2027-01-01 P1-A2 publish command used `T:\MysticOS`. M1 paths must never be assumed to exist on M2. M2's official production Data Root remains unconfirmed and must be discovered read-only rather than inferred from the M1 Data Root.

The registry does not authorize creating directories, changing ACLs, provisioning production keys, installing/starting services, or invoking Stage 2 runtime. Overall P1-A2 remains OPEN / NOT PASS / PRODUCTION BLOCKED.

## 24. USER32 Stage 2 mandatory integrity and probe artifact pinning — source committed; build pending

**Date:** 2027-01-01

Following the prior source review, Stage 2 preflight was extended in two bounded areas. These changes are source-only at this checkpoint; no local build result or runtime result is claimed.

### Worker-token Mandatory Integrity Control (MIC)

- After the existing Worker-token DACL AccessCheck operations, the preflight now requests the Mandatory Label SACL for each probe parent directory and for the probe file.
- It parses the mandatory-label ACE and accepts only a single unambiguous label with a supported integrity SID and supported policy bits.
- The Worker token's integrity level is the already-verified Medium level (RID 8192). For a higher-integrity object, the preflight rejects NO_EXECUTE_UP for directory traversal/image execution and NO_READ_UP for probe-file read.
- Missing/unreadable SACL, absent or ambiguous mandatory-label ACE, unsupported integrity SID/policy, or malformed SDDL fails closed. The code does not enable privileges, change SACLs, or modify ACLs.
- This is an explicit policy evaluation, not a claim that AccessCheck itself evaluates MIC. The existing DACL check and the separate mandatory-label check remain distinct.

### Probe artifact pinning across hash verification and process creation

- The probe's containing directory is opened with a handle that allows read sharing only and is checked for directory type and rejected if it is a reparse point. This avoids holding restrictive handles on unrelated ancestor directories.
- The probe file is opened by handle with read access and read sharing only, and its file attributes are checked through that handle to reject directories and reparse points.
- SHA-256 is calculated from that same open file handle. The file and containing-directory handles remain open through the suspended process creation call and are released immediately after the call returns.
- The restrictive share modes are intended to block write/delete/rename replacement of the file and mutation/rename of its containing directory during the verification-to-creation interval. If a conflicting handle prevents acquiring either lock, the operation fails closed before process creation.
- This reduces the path-based hash-to-launch replacement window; it is not a runtime proof that Windows loader behavior or Worker access will succeed. That requires the separately approved Stage 2 runtime, which remains uninvoked.

### Current evidence boundary

- Source changes are committed on main; M1/M2 build verification is pending.
- DACL and MIC preflight code has not yet executed against an actual Worker token.
- No child process was created or resumed by these source changes. USER32 initialization remains untested.
- No ACL, SACL, owner, service configuration, credential, or user-right assignment was changed. The service was not started and the installed service binary was not replaced by these GitHub source updates.

**Current Stage 2 disposition:** DACL + MIC preflight implemented in source; artifact and containing-directory handles pinned through process creation in source; build NOT YET VERIFIED; preflight NOT EXECUTED; runtime NOT RUN. Stage 1 remains CLOSED. Overall P1-A2 remains OPEN / NOT PASS / PRODUCTION BLOCKED.

