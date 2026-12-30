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
