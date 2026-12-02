# MysticOS Two-Repository Ed25519 Release Signing Architecture

Status: **PARTIALLY IMPLEMENTED — P5.8.28 Repo B bootstrap and P5.8.29 Repo A build-only candidate workflow committed; documentation now selects Repo B repository-level Actions secrets (Option A); signer and end-to-end operation NOT VERIFIED**

Scope: preserve MysticOS's existing Ed25519 detached-attestation format and verifier while moving the private signing key and signing operation into a separate private GitHub repository. Selected custody model: Repo B repository-level GitHub Actions secrets (Option A), with GitHub Free + private repository limitations explicitly accepted and documented. No external KMS/HSM or OIDC integration is in scope for this P5 implementation.

This document records the architecture and migration evidence. Baseline reviewed: Repo A main at 730d632c75939957e4b23e4dbfac7cb96462d59b. On Máy 2, the focused SQLite permissions suite passed 5/5 and the candidate workflow Prettier check passed. CI for that baseline has not been independently confirmed. The private Signer repository and MysticOS build-only candidate workflow exist; no signer workflow, PAT, private key, production trust anchor or candidate run has been operationally verified, and no artifact has been signed or published. No release tag has been created.

## 2026-12-02 schema v2 implementation evidence

Repo A main now generates integrity manifest schema v2 by recursively inventorying every regular file under dist/, and emits provenance schema v2 bound to the manifest bytes and complete file count. Repo A's local and independent verifiers, plus the existing signing/verification entry points, consume the same complete inventory. Repo B main now rejects schema v1, verifies every dist file and rejects any missing or unlisted file. Repo B Candidate Intake Validation CI passed 13 Python tests, including static SVG and nested non-JS/CSS files. Repo A CI for the schema-v2 change is still running at the time of this note. No real Repo A candidate artifact has been dispatched or intake-verified; no PAT, signing key or signing secret has been configured; no release tag or signed release has been created.

## 1. Goals and non-goals

### Goals

- Keep the existing Ed25519 algorithm and MysticOS verifier contract.
- Keep the long-lived private signing key out of the MysticOS repository.
- Make MysticOS responsible only for building and publishing an unsigned candidate.
- Make a separate, minimal Signer repository responsible for candidate intake, validation, signing and independent post-sign verification.
- Bind every signature to the exact source commit, build provenance and emitted assets.
- Fail closed on missing metadata, unknown/revoked keys, wrong revisions, invalid signatures and artifact tampering.
- Use GitHub Free + private capabilities and manual operator steps.

### Non-goals

- No external KMS/HSM, cloud signing service or OIDC integration in this selected implementation.
- No change from Ed25519 to ECDSA or RSA.
- No claim that GitHub Free + private provides protected branches, repository rulesets, Environment protection, required reviewers or enforced two-person approval.
- No automatic deployment or GitHub Release publication in the first migration.
- No claim that repository-level Actions secrets are isolated to one workflow.

## 2. Trust model and security boundary

Two repositories are used:

1. **Repo A — MysticOS** (nguyenhothanhtuan19101978-creator/MysticOS): source, build workflow, unsigned build candidate, integrity manifest and build provenance. It must not contain or reference the production signing private key.
2. **Repo B — MysticOS-Release-Signer** (new private repository): small, reviewed signer/verifier code, signing workflow, trusted public keyring and the Ed25519 private key in a repository Actions secret.

Repo B is the signing trust boundary. Only a minimal set of trusted maintainers should have write access. The signer must not execute source code, package scripts, install hooks, build scripts or other executables supplied by Repo A while the private key is available to the job.

Treat all candidate artifacts and metadata from Repo A as untrusted input until independently validated. The Signer must use its own reviewed code and independently retrieve authoritative run, tag and commit metadata from GitHub.

### Important GitHub Free + private limitation

GitHub Free + private repositories do not provide the protected-branch/ruleset and Environment approval controls required to enforce a release policy inside GitHub. Therefore:

- Do not rely on Environment as an approval gate or as a source of Environment secrets.
- Do not claim that main or release tags are technically immutable.
- Do not claim that GitHub enforces two-person approval.
- The selected Option A stores the Ed25519 private key as a repository-level Actions secret in Repo B. Such secrets are available to any workflow in Repo B that can reference them; they are not isolated to one workflow and do not provide an Environment approval boundary.
- A separate Signer repository reduces exposure to MysticOS workflows but does not isolate the secret from other workflows in the Signer repository. This is an accepted security limitation, not HSM-equivalent custody.
- Keep the Signer repository minimal, limit write access to trusted maintainers, and review every workflow change before using the signing key.
- Manual confirmation by a second person outside GitHub can be recorded as process evidence, but it is not equivalent to GitHub-enforced required review.

This is a meaningful separation of key exposure from the build repository, not an HSM-equivalent or malicious-maintainer-proof system. Repo B must therefore remain minimal: restrict write access, avoid unrelated or untrusted-trigger workflows, pin Actions, review all workflow changes, and never expose repository secrets to candidate-controlled code.

## 3. High-level architecture

~~~text
Repo A: MysticOS (private)
  reviewed source tag + source commit
            |
            v
  build-only GitHub Actions workflow
            |
            v
  dist + integrity manifest + provenance
  + release-candidate metadata
            |
            v
  unsigned candidate artifact
            |
            | transfer using read-only credential
            v
Repo B: MysticOS-Release-Signer (private)
  manual workflow_dispatch by trusted maintainer
            |
            v
  fetch authoritative run/tag/commit metadata
            |
            v
  safe archive intake + independent validation
            |
            v
  Ed25519 signing using Repo B Actions secret
            |
            v
  separate runner downloads signed bundle
            |
            v
  independent strict verification
            |
            v
  signed release artifact + evidence record
~~~

The first version should store the signed artifact as an artifact of the Signer workflow. Do not give the Signer a write token to MysticOS merely to upload a signature. Publication and deployment remain separate manual steps.

## 4. Candidate contract between repositories

The candidate is a versioned archive with a stable layout. The exact existing MysticOS manifest and provenance filenames must be preserved or explicitly mapped; do not silently rename or alter the signed attestation payload.

Illustrative layout:

~~~text
release-candidate/
  release-candidate.json
  dist/
    ... emitted assets ...
    mysticos-build-provenance.json
    mysticos-build-integrity.json
~~~

Illustrative release-candidate.json:

~~~json
{
  "schemaVersion": 1,
  "repository": "nguyenhothanhtuan19101978-creator/MysticOS",
  "tag": "vX.Y.Z",
  "sourceRevision": "<40-character-commit-sha>",
  "workflowRunId": "<numeric-run-id>",
  "workflowRunAttempt": 1,
  "artifactName": "mysticos-candidate-vX.Y.Z",
  "createdAt": "<UTC timestamp>"
}
~~~

These values are examples, not a real release. The Signer must not trust the candidate's self-declared repository, run ID, tag or source revision. It must independently query GitHub and compare those authoritative values with the candidate metadata and the operator-supplied expected values.

### Integrity and provenance schema v2

The candidate contract now uses a dist-wide integrity inventory:

- **release-metadata/mysticos-build-integrity.json** has schemaVersion 2, algorithm sha256, sourceRevision, coverage, and files.
- coverage is exactly { root: "dist", fileCount }; there is no exclusion list because both metadata files are stored outside dist/.
- Each files[] entry is exactly { file, hash, bytes }; file is a normalized relative path beneath dist/, hash is sha256:<64 lowercase hex>, and bytes is the exact byte length.
- The inventory recursively includes every regular file beneath dist/, including nested directories, JS, CSS, SVG, fonts, images, JSON, text and binary files. It rejects symlinks and non-regular filesystem entries.
- Integrity and provenance metadata live outside `dist/`, so the manifest covers every regular file in `dist/` without exclusions. Provenance binds the exact integrity-manifest bytes.
- **release-metadata/mysticos-build-provenance.json** is schema v2 (mysticos-build-provenance-v2) and binds the manifest digest plus verifiedFileCount.
- Repo B accepts only schema v2, validates every listed file's digest and byte count, then compares the manifest set with every regular file in the archive's dist/ tree. Missing, extra, duplicate, unsafe, case-colliding, symlink and special-file entries fail closed.

The detached Ed25519 release-attestation envelope and signing context remain v1 for compatibility; the signed provenance payload is now v2. The detached attestation is stored under release-output/ outside dist/ and must be transferred alongside the dist payload; it is not a third exclusion from the complete dist inventory. Set MYSTICOS_RELEASE_ATTESTATION_PATH=release-output/mysticos-build-provenance-attestation.json when explicitly verifying it. This schema upgrade does not create a release tag or sign/publish an artifact. Existing v1 candidate artifacts are intentionally rejected by the new intake validator.

### Candidate build responsibilities

The MysticOS workflow must:

1. Check out the requested existing release tag.
2. Validate the tag format and confirm the checked-out commit is exactly that tag.
3. Capture the full source commit SHA.
4. Run the locked build and existing build-integrity/provenance generation checks.
5. Ensure the manifest inventory covers all emitted assets.
6. Package the build output, provenance, integrity manifest and candidate metadata.
7. Upload an unsigned candidate artifact with a bounded retention period.
8. Never access or reference a signing private key.
9. Never sign or publish the release.

The implemented candidate workflow retains artifacts for 14 days. The operator must dispatch the Signer before the artifact expires.

## 5. Artifact transfer

### Initial recommended approach

Use GitHub Actions artifacts from Repo A and retrieve them from Repo B using a Fine-grained Personal Access Token (PAT) stored as a secret in Repo B.

The PAT should be restricted to the MysticOS repository and read-only permissions needed to inspect workflow runs/artifacts and source tags/commits. In particular, use the minimum required permissions such as:

- Actions: read
- Contents: read

Do not grant Contents: write, Actions: write, Administration, tag creation or release publication permissions. Verify the exact permissions against the GitHub API endpoints used by the implementation.

The Signer should request the artifact by exact repository, run ID, run attempt and artifact name. It must check that the run completed successfully and was produced by the specifically allowed build workflow. It must reject ambiguous or duplicate artifact names.

Do not transfer the private key, public-key trust anchor or signing authority through the candidate artifact.

### Safe archive handling

Before extracting or consuming an archive, reject:

- Absolute paths and path traversal entries such as ../.
- Duplicate paths or case-colliding paths where relevant.
- Unexpected symlinks, hard links, devices or special files.
- Unexpected top-level paths and unlisted files.
- Excessive file counts, sizes or decompressed size.
- Files not covered by the expected manifest/inventory.

Never execute candidate files or package scripts in the signing job.

## 6. Signer repository design

Suggested repository name: **MysticOS-Release-Signer**.

Suggested minimal structure:

~~~text
.github/
  workflows/
    sign-mysticos-release.yml
src/
  candidate-intake.mjs
  verify-candidate.mjs
  sign-release.mjs
  verify-signed-bundle.mjs
trust/
  release-keyring.json
docs/
  SIGNER_OPERATIONS.md
  THREAT_MODEL.md
tests/
  candidate-intake.test.mjs
  signer-policy.test.mjs
  signed-bundle-verification.test.mjs
~~~

This is a proposed structure. Before implementation, map the current MysticOS signer and verifier modules so the attestation byte format, signature encoding, key IDs and key lifecycle semantics remain compatible.

### Repository controls

- Private repository.
- Keep write access to the smallest practical set of trusted maintainers (ideally one maintainer initially).
- Do not add general-purpose CI workflows, PR-triggered workflows or third-party automation that can access secrets.
- Do not use pull_request_target, issue_comment, arbitrary workflow inputs, user-supplied scripts or arbitrary URLs in signing jobs.
- Use explicit least-privilege GITHUB_TOKEN permissions, normally contents: read.
- Pin third-party Actions to full commit SHAs and review updates.
- Keep signer code, workflow and keyring changes under manual review and evidence recording.
- Never print secrets, PEM material, environment dumps or private-key-derived material in logs.
- Do not use caches for private key material or signing inputs containing secrets.

These are procedural and repository-scope controls. Without protected branches/rulesets on this plan, GitHub cannot technically prevent a repository writer from changing the workflow or default branch.

## 7. Secrets and public trust configuration

Configure these in Repo B → Settings → Secrets and variables → Actions.

### Secrets

| Name | Purpose |
|---|---|
| MYSTICOS_RELEASE_SIGNING_PRIVATE_KEY_PEM | Ed25519 private key in the existing supported PKCS#8 PEM format |
| MYSTICOS_SOURCE_REPO_READ_TOKEN | Fine-grained read-only PAT for Repo A artifact/run and source metadata access |

### Variables / fixed policy configuration

| Name | Purpose |
|---|---|
| MYSTICOS_SOURCE_REPOSITORY | Exact Repo A full name |
| MYSTICOS_RELEASE_SIGNING_KEY_ID | Key ID corresponding to the trusted public key |
| MYSTICOS_ALLOWED_BUILD_WORKFLOW | Exact allowed candidate build workflow path |

The public keyring may be stored in Repo B as reviewed trust configuration. The consumer verifier must obtain its trusted public keyring independently of the signed bundle. Never accept a public key supplied only by the artifact being verified.

Repository Actions secrets are not Environment secrets and are not isolated to a single workflow. Any workflow in Repo B that can reference repository secrets is within the secret exposure boundary. This is why Repo B must remain small and tightly controlled. The selected model intentionally accepts this limitation instead of claiming protected Environment approval or HSM custody. Do not add the private-key secret until the signer implementation, negative tests, collaborator review and workflow inventory are complete.

Never request or send private keys, PATs or other credentials through ChatGPT, issues, commits, logs or artifacts.

## 8. Signing workflow contract

The Signer workflow should be manually dispatched on its trusted default branch. Inputs should be limited to:

- source_run_id
- source_run_attempt
- release_tag
- expected_source_sha

Inputs are requests, not proof. The workflow must independently validate them.

### Job A — Intake and validation (no private key)

1. Validate input formats and reject blank or malformed values.
2. Query GitHub for the exact Repo A workflow run.
3. Verify repository identity, allowed workflow identity/path, successful conclusion, run ID and attempt.
4. Retrieve the exact artifact and check its name, run association and retention.
5. Query GitHub for the tag and resolve its current commit.
6. Compare authoritative tag commit with expected_source_sha and candidate metadata.
7. Verify the commit satisfies the release policy (including ancestry of the designated source branch if required).
8. Safely inspect the archive.
9. Independently validate build provenance, manifest digest, source revision, inventory, sizes and every emitted asset.
10. Produce a validated, immutable handoff for the signing job.

This job must not receive the private key secret.

### Job B — Sign (private key available only here)

1. Consume only the validated handoff.
2. Re-check the handoff's digest and expected source revision.
3. Load the private key only immediately before signing.
4. Confirm that the configured key ID maps to the corresponding public key in the trusted keyring.
5. Enforce the existing active/retired/revoked key lifecycle.
6. Sign the exact existing attestation bytes with Ed25519.
7. Immediately verify the detached signature using the corresponding trusted public key.
8. Create the signed bundle.
9. Upload it as a new artifact in Repo B.

Do not checkout or execute Repo A source in this job. Do not run npm install, npm ci, package scripts or candidate executables while the private key is available.

### Job C — Independent verification (separate runner)

1. Start on a fresh runner.
2. Checkout only reviewed verifier code from Repo B.
3. Download the signed bundle from the Signer workflow.
4. Verify the detached signature using the trusted public keyring.
5. Require an independently supplied expected source revision.
6. Independently validate provenance, manifest digest, asset inventory and every emitted asset.
7. Enforce key lifecycle and strict fail-closed behavior.
8. Upload a verification report and retain the signed artifact only if every check passes.

The final job must not trust a success flag generated by the signing job. It must re-read and verify the transferred artifact.

## 9. Ed25519 compatibility requirements

Preserve the existing MysticOS contract:

- Algorithm: Ed25519.
- Existing private-key PEM encoding.
- Existing public-key PEM encoding.
- Existing key ID semantics.
- Existing attestation serialization and exact signed byte sequence.
- Existing detached signature encoding and filename, unless a deliberate versioned migration is approved.
- Existing trusted keyring schema and active/retired/revoked lifecycle behavior.
- Existing strict verifier requirements, including independently supplied expected source revision.

Do not add JSON reserialization, whitespace normalization or newline conversion between signing and verification unless the current attestation format explicitly defines canonicalization. The signer must sign exactly the bytes the verifier expects.

Before porting code, inspect the current implementation and tests in MysticOS. Do not infer filenames or formats from this architecture document.

## 10. Manual approval and release governance

Because GitHub Free + private does not supply the required Environment approval or protected-branch/tag enforcement, use this explicit manual procedure:

1. A maintainer reviews the candidate source commit, tag, build run and candidate artifact.
2. A trusted Signer maintainer confirms the candidate metadata independently.
3. The Signer maintainer opens Actions in Repo B and manually dispatches the signing workflow on the trusted default branch.
4. The workflow records github.actor, run ID, timestamp, tag, source SHA, source build run, artifact identity and key ID in the evidence report.
5. If a second-person check is desired, obtain it through a separate controlled channel and record the approver and evidence reference. This is a process control only; it is not GitHub-enforced approval.
6. Do not publish or deploy automatically as part of this first version.

Do not claim that release tags are immutable. The Signer must query the tag at signing time and bind the signature to the resolved commit SHA. If the tag later moves, the signature still identifies the original SHA; a consumer must not infer that the tag remains unchanged.

## 11. Required negative tests

| Scenario | Required result |
|---|---|
| Unknown tag | Reject |
| Tag resolves to a different commit | Reject |
| Candidate source SHA differs from authoritative GitHub SHA | Reject |
| Run belongs to another repository | Reject |
| Run was not produced by the allowed build workflow | Reject |
| Run did not complete successfully | Reject |
| Wrong run attempt or artifact association | Reject |
| Artifact missing or expired | Reject |
| Archive path traversal or unsafe entry | Reject |
| Missing provenance or integrity manifest | Reject |
| Manifest digest mismatch | Reject |
| Missing, extra or modified asset | Reject |
| Wrong key ID or unknown public key | Reject |
| Retired key beyond verification deadline | Reject |
| Revoked key | Reject |
| Invalid or modified signature | Reject |
| Signed bundle modified after signing | Reject |
| Missing independent expected source revision | Reject |
| Missing trust keyring | Reject |

Tests must prove both the positive path and the fail-closed negative paths. Do not weaken strict mode to make a dry-run pass.

## 12. Migration plan and checkpoints

### P5.8.28 — Two-repository architecture

- Create the private Signer repository.
- Restrict collaborators.
- Record the trust model, artifact contract and operator process.
- Do not add secrets or production keys yet.

Exit evidence: repository exists, access has been reviewed, design and data contract are committed.

### P5.8.29 — MysticOS build-only candidate

- Convert the current MysticOS release workflow to build-only.
- Retain source tag validation, build integrity and provenance generation.
- Add candidate metadata and upload an unsigned artifact.
- Remove all signing private-key references from MysticOS workflow.
- Do not create a signed release.

Exit evidence: candidate build succeeds and no signing secret is required or referenced.

### P5.8.30 — Signer artifact intake and independent candidate validation

- Implement GitHub run/artifact retrieval with read-only PAT.
- Verify run identity, workflow, tag and commit from GitHub.
- Implement safe archive handling.
- Validate provenance, manifest and every emitted asset.

Exit evidence: valid candidate accepted; malformed, tampered, wrong-run and wrong-revision candidates rejected.

### P5.8.31 — Ed25519 signer migration

- Port only the minimum trusted signing code to Repo B.
- Preserve the existing attestation and signature format.
- Use a separate test key first.
- Validate key ID/public key correspondence and lifecycle behavior.
- Keep private key out of Repo A.

Exit evidence: test-key signing and verification pass without changing the existing consumer contract.

### P5.8.32 — Independent post-sign verification

- Add a fresh-runner verification job.
- Download the signed bundle as a transferred artifact.
- Run the strict verifier with independent expected source revision and trusted keyring.
- Add all negative tests.

Exit evidence: independent verify passes for valid bundle and fails for tampered/invalid bundles.

### P5.8.33 — Access, repository-secret and manual approval procedure

- Review Repo B collaborators and every workflow that can reference repository Actions secrets.
- Keep the signer repository minimal; do not add PR-, issue-comment- or candidate-triggered workflows with access to signing secrets.
- Add the fine-grained read-only source token and Ed25519 private-key repository secret only after P5.8.30–P5.8.32 tests pass.
- Verify the source token is limited to Repo A and only the required read permissions.
- Document operator and optional external second-person confirmation.
- Record that repository-level secrets are not workflow-isolated and GitHub Free + private does not provide protected Environment approval or enforced tag governance.

Exit evidence: reviewed collaborator/workflow inventory, secret inventory, least-privilege source-token scope and operator procedure.

### P5.8.34 — Pre-release dry-run

- Create a new, unused pre-release tag for a reviewed commit.
- Build candidate in Repo A.
- Dispatch signer manually in Repo B.
- Confirm intake, sign and independent verify all pass.
- Run negative tests and inspect evidence.
- Confirm no GitHub Release or deployment was published.
- Record workflow URLs, run IDs, tag, SHA, key ID, artifact names and verification report.

Exit evidence: a real end-to-end workflow run succeeds and its evidence is retained. Until then, status remains **IMPLEMENTED / NOT OPERATIONALLY VERIFIED**.

## 13. Rollback and incident response

If signer workflow or key handling is suspected compromised:

1. Stop signing immediately.
2. Disable the signing workflow or remove the private-key secret.
3. Revoke the compromised key ID in the independently trusted keyring.
4. Preserve workflow logs and artifact evidence without exposing secrets.
5. Identify every artifact signed by the affected key.
6. Generate and register a replacement Ed25519 key through the approved operator process.
7. Test with a non-production candidate before resuming production signing.
8. Do not silently overwrite or re-sign an existing attestation.

For planned rotation, add the new active public key, retire the old key with a documented verification deadline, and verify retained historical artifacts before removing old public keys.

## 14. Current MysticOS workflow migration notes

The workflow at `.github/workflows/mysticos-signed-release-provenance.yml` has been converted to one build-only candidate job. It validates the requested tag against the checked-out commit, runs the existing locked build and integrity/provenance checks, writes `release-candidate.json`, and uploads an unsigned artifact. Third-party actions are pinned to full commit SHAs. The workflow has `contents: read`, does not persist checkout credentials, and contains no signing job, private-key reference, trusted-keyring secret or signing Environment. The workflow commit is present, but a real `workflow_dispatch` run and artifact inspection are still required.

The migration uses the explicitly selected Option A: Repo B repository-level Actions secrets. This is not an assertion that repository secrets are isolated to one workflow; the wider Repo B workflow exposure boundary is accepted and must be mitigated through a minimal repository and strict workflow review.

The migration must be architectural, not a simple substitution of Environment secrets with repository secrets:

- Repo A retains only the build/candidate job.
- Repo B receives candidate metadata and artifact.
- Repo B performs intake validation before any private key is made available.
- Repo B signs using its own reviewed code.
- Repo B independently verifies the transferred signed bundle.
- No signing private key is stored in Repo A.
- No write credential to Repo A is needed for the first version.
- The private-key secret is configured only in Repo B and only after intake, signing and independent verification code plus negative tests have been reviewed.

The existing release-workflow-enforcement.test.ts has been updated to assert exact tag/commit validation, candidate metadata and upload, absence of signing jobs/secrets/Environment in Repo A, and continued strict verifier expectations. The test has not yet been run on Máy 2.

Before changing code, fetch and inspect the current signer, verifier, manifest, provenance and test implementations to preserve their exact contracts.

## 15. Definition of done

The two-repository signing design is operational only when all of the following evidence exists:

- The private Signer repository exists and has a reviewed collaborator/workflow inventory.
- MysticOS build workflow produces an unsigned candidate without referencing signing secrets.
- The Signer retrieves only the expected candidate from the expected successful build run.
- The Signer independently validates authoritative run, tag, commit, provenance, manifest and all assets.
- The Ed25519 signature is byte-compatible with the existing MysticOS verifier.
- The private key exists only as a Signer repository secret and is not printed, exported or included in artifacts.
- A fresh runner independently verifies the transferred signed bundle in strict mode.
- All required negative tests pass.
- A real pre-release dry-run has a retained evidence record.
- No unapproved deployment or release publication occurs.

Until all conditions are evidenced, report the migration as **PARTIALLY IMPLEMENTED / NOT OPERATIONALLY VERIFIED**. The candidate workflow commit and local test alone do not complete the migration.
