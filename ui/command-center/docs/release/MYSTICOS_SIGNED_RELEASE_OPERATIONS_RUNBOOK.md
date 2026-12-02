# MysticOS Signed Release Operations Runbook

Status: operator procedure for the P5 two-repository Ed25519 release flow.
Documentation decision: use Repo B repository-level GitHub Actions secrets
(Option A), not GitHub Environments and not external KMS/HSM. This document
does not provision GitHub settings, create secrets, generate keys, publish
releases or prove that a workflow run has succeeded.

Last reviewed against Repo A main baseline
730d632c75939957e4b23e4dbfac7cb96462d59b. On Máy 2, the focused
SqliteStoragePermissions suite passed 5/5 and the Prettier check for the
candidate workflow passed. CI for that commit has not been independently
confirmed. No release tag has been created and no candidate/signature has
been operationally verified.

## 2026-12-02 schema v2 implementation evidence

Repo A main now generates integrity manifest schema v2 by recursively inventorying every regular file under dist/, and emits provenance schema v2 bound to the manifest bytes and complete file count. Repo A's local and independent verifiers, plus the existing signing/verification entry points, consume the same complete inventory. Repo B main now rejects schema v1, verifies every dist file and rejects any missing or unlisted file. Repo B Candidate Intake Validation CI passed 13 Python tests, including static SVG and nested non-JS/CSS files. Repo A CI for the schema-v2 change is still running at the time of this note. No real Repo A candidate artifact has been dispatched or intake-verified; no PAT, signing key or signing secret has been configured; no release tag or signed release has been created.

## 1. Security boundaries

- Never commit, paste into chat, print in CI logs, or store in a repository
  variable the Ed25519 private key.
- The private key is stored only as the
  `MYSTICOS_RELEASE_SIGNING_PRIVATE_KEY_PEM` repository Actions secret in
  Repo B. Do not use a GitHub Environment for this design.
- The trusted keyring contains public keys only. Maintain it independently
  from the artifact being verified.
- Do not use a production signing key for local experimentation or test
  fixtures. Use a separately governed key and environment for non-production
  tests if one is provisioned.
- A successful local build is not a signed release. A successful signing job
  is not enough: the independent `verify` job must also pass.
- The current workflow creates and retains an artifact; it does not publish a
  GitHub Release or deploy the application.

## 2. GitHub Free + private repository limitation

MysticOS currently uses a private repository on GitHub Free. Under GitHub's
current plan rules, Environments, Environment secrets, deployment branch/tag
policies and deployment protection rules are not available for this
combination. A workflow job that references `mysticos-release-signing` may
cause GitHub to create an unprotected Environment implicitly; that does not
create an approval gate and does not make Environment secrets available.

The selected design deliberately uses Repo B repository-level Actions
secrets. Such secrets may be referenced by any workflow in Repo B; they are
not isolated to one workflow and do not provide an Environment approval
boundary. This is an accepted limitation of Option A, mitigated by keeping
Repo B minimal, restricting write access to trusted maintainers, avoiding
unrelated workflows and reviewing every workflow change before signing.
This is not equivalent to HSM custody or protection against a malicious
repository writer.

Never create either signing secret in Repo A. Do not use GitHub Environment
secrets or imply that an Environment is protected on this plan. Do not add
the private-key secret until the signer implementation, negative tests,
workflow inventory and access review are complete.

The approved operational design is Repo B repository-level Actions secrets:
the Ed25519 private key and a narrowly scoped read-only token for Repo A.
Signing remains disabled until the staged signer and independent verifier
are implemented and reviewed.

## 3. Generate and register the Ed25519 key

Generate the key pair using an approved offline key-generation process
on a trusted operator machine. Keep the private key under encrypted,
access-controlled custody and make only the public key available for the
reviewed Repo B trust keyring. The required encodings are:

- Private key: Ed25519 PKCS#8 PEM.
- Public key: Ed25519 SubjectPublicKeyInfo (SPKI) PEM.

Do not generate or upload a key through a repository file, commit, issue,
pull request, chat message or CI log. Keep an encrypted, access-controlled
backup and document the recovery owner before enabling production signing.

Choose a stable key ID, for example
`mysticos-release-ed25519-2026-01`. The ID must match the keyring entry and
the `MYSTICOS_RELEASE_SIGNING_KEY_ID` repository variable exactly.

## 4. Build the trusted keyring

Create the JSON below outside the repository. Replace the example key ID,
public key and activation timestamp with the real values. The timestamp must
be canonical UTC with milliseconds. For a newly active key, use
`notAfter: null` and `verifyUntil: null`.

```json
{
  "schemaVersion": 1,
  "keys": [
    {
      "keyId": "mysticos-release-ed25519-2026-01",
      "algorithm": "Ed25519",
      "publicKeyPem": "-----BEGIN PUBLIC KEY-----\\nREPLACE_WITH_REAL_PUBLIC_KEY_BODY\\n-----END PUBLIC KEY-----\\n",
      "status": "active",
      "notBefore": "REPLACE_WITH_ACTIVATION_UTC_TIMESTAMP",
      "notAfter": null,
      "verifyUntil": null
    }
  ]
}
```

The keyring parser requires exactly the documented root and entry fields,
unique key IDs, Ed25519 public keys, valid time windows and no more than one
active key. A retired key must have a `verifyUntil` deadline. A revoked key is
never accepted. Only retired keys may define `verifyUntil`.

The public key in the keyring must correspond to the private key. The signing
script checks this before it creates an attestation.

## 5. Repo B signing configuration — blocked until implementation is reviewed

The selected Option A configuration uses two repository-level Actions secrets
in Repo B only:

- `MYSTICOS_RELEASE_SIGNING_PRIVATE_KEY_PEM`: Ed25519 PKCS#8 private key.
- `MYSTICOS_SOURCE_REPO_READ_TOKEN`: fine-grained PAT limited to Repo A with
  only the read permissions required for Actions run/artifact metadata and
  Contents/tag/commit metadata.

Use these Repo B variables for fixed policy:

- `MYSTICOS_SOURCE_REPOSITORY`: exact Repo A full name.
- `MYSTICOS_RELEASE_SIGNING_KEY_ID`: key ID corresponding to the public key.
- `MYSTICOS_ALLOWED_BUILD_WORKFLOW`: exact Repo A candidate workflow path.

The public keyring is reviewed public trust material in Repo B. It must be
loaded independently by the verifier and must never be accepted solely from
the candidate or signed artifact.

Before adding either secret, complete all of the following:

- Implement the intake job without access to the private-key secret.
- Implement the signing job using only the validated handoff; do not checkout
  or execute Repo A code and do not run candidate package scripts in this job.
- Implement a separate fresh-runner verification job without the private key.
- Verify the existing Ed25519 attestation bytes, signature encoding and
  key-lifecycle contract remain compatible with MysticOS.
- Add positive and negative tests for wrong repository/run/workflow/tag/SHA,
  unsafe archives, manifest or asset tampering, unknown/revoked keys and
  invalid signatures.
- Review Repo B collaborators and every workflow that could access repository
  secrets. Keep the workflow inventory minimal and pin third-party Actions
  to full commit SHAs.
- Document secret rotation, incident response and recovery ownership.

Repository-level secrets are exposed to any workflow in Repo B that can
reference them. Do not add pull-request, issue-comment or general-purpose
workflows that can expose these secrets. Never paste private keys or PATs into
ChatGPT, commits, issues, logs or artifacts.

The expected source revision must come from authoritative Repo A run/tag
metadata and be independently checked; it must not be trusted merely because
it was supplied as a workflow input. Do not weaken strict mode to make a
dry-run pass.

## 6. Protect release tags

GitHub Free + private does not provide enforceable repository rulesets or
protected-tag controls for this setup. Therefore use an explicit manual
governance procedure and do not claim tags are technically immutable:

- Restrict repository write access to trusted maintainers.
- Review the exact source commit and tag name before creating a release tag.
- Record the operator and an independent second-person confirmation outside
  GitHub when that process is required.
- Never move or delete a release tag after it has been used; if it is wrong,
  stop and document the incident rather than silently replacing it.
- The signer must resolve the tag through GitHub at signing time and compare
  its commit with the expected full source SHA.

The Repo A candidate workflow independently validates the v-prefixed
semantic-version format and that the checked-out commit exactly matches the
requested existing tag. These checks do not make the tag immutable.

## 6A. Integrity and provenance schema v2

The candidate contract now uses a dist-wide integrity inventory:

- **release-metadata/mysticos-build-integrity.json** has schemaVersion 2, algorithm sha256, sourceRevision, coverage, and files.
- coverage is exactly { root: "dist", fileCount }; there is no exclusion list because both metadata files are stored outside dist/.
- Each files[] entry is exactly { file, hash, bytes }; file is a normalized relative path beneath dist/, hash is sha256:<64 lowercase hex>, and bytes is the exact byte length.
- The inventory recursively includes every regular file beneath dist/, including nested directories, JS, CSS, SVG, fonts, images, JSON, text and binary files. It rejects symlinks and non-regular filesystem entries.
- Integrity and provenance metadata live outside `dist/`, so the manifest covers every regular file in `dist/` without exclusions. Provenance binds the exact integrity-manifest bytes.
- **release-metadata/mysticos-build-provenance.json** is schema v2 (mysticos-build-provenance-v2) and binds the manifest digest plus verifiedFileCount.
- Repo B accepts only schema v2, validates every listed file's digest and byte count, then compares the manifest set with every regular file in the archive's dist/ tree. Missing, extra, duplicate, unsafe, case-colliding, symlink and special-file entries fail closed.

The detached Ed25519 release-attestation envelope and signing context remain v1 for compatibility; the signed provenance payload is now v2. The detached attestation is stored under release-output/ outside dist/ and must be transferred alongside the dist payload; it is not a third exclusion from the complete dist inventory. Set MYSTICOS_RELEASE_ATTESTATION_PATH=release-output/mysticos-build-provenance-attestation.json when explicitly verifying it. This schema upgrade does not create a release tag or sign/publish an artifact. Existing v1 candidate artifacts are intentionally rejected by the new intake validator.

## 7. First signed dry-run

Only after the Repo B signer, repository-secret handling, independent
verifier, negative tests and manual tag-governance procedure have been
implemented and independently reviewed:

1. Select a reviewed release candidate commit.
2. Create an approved pre-release tag such as `v0.0.0-rc.1` (use the next
   unused version in the repository; do not overwrite an existing tag).
3. Open Actions → MysticOS Signed Release Provenance → Run workflow.
4. Supply the exact existing pre-release tag.
5. Confirm the manually dispatched Repo B workflow is running from its
   trusted default branch. Repository secrets are available to Repo B
   workflows and are not protected by an Environment approval gate.
6. Confirm all three jobs pass:
   - `build`: validates the tag, builds and uploads the immutable unsigned
     artifact.
   - `sign`: checks the private/public key match, validates the key lifecycle,
     independently verifies provenance and assets, signs and verifies the
     detached attestation, then uploads the signed artifact.
   - `verify`: on a separate runner, downloads the transferred signed
     artifact and independently checks the trusted signature, source revision,
     integrity manifest, asset inventory and every regular file in dist/.
7. Record the workflow URL, run ID, tag, source commit, key ID, artifact name,
   approver and all three job results in the release evidence record.
8. Confirm that no GitHub Release was published and no deployment occurred.

A failed or skipped job means the dry-run failed. Do not treat a manual
operator check as a GitHub-enforced approval, weaken strict mode, replace the
keyring with an artifact-supplied key, or manually mark the release verified.

## 8. Rotation and incident response

For planned rotation:

1. Generate a new Ed25519 pair in the approved key-management system.
2. Add the new public key as the only `active` key and update the
   `MYSTICOS_RELEASE_SIGNING_KEY_ID` variable and private-key repository
   secret together under an approved change.
3. Change the previous key to `retired` with a documented `verifyUntil`
   deadline if historical signatures must remain verifiable.
4. Run the full signed dry-run and verify both current and retained historical
   artifacts as applicable.
5. Remove retired public keys only after the retention and evidence policy
   permits it.

For suspected private-key compromise, stop signing immediately, remove or
rotate the Repo B private-key secret, revoke the affected key in the reviewed
public keyring, and investigate all artifacts signed by that key. Revoked keys are rejected
even if their former validity period has not ended. Preserve incident evidence
and do not silently re-sign or overwrite an existing attestation.

## 9. Exit criteria and evidence boundary

The P5 two-repository signed dry-run is complete only when all of the
following are recorded:

- Repo B signer workflow, intake validation, signing job and independent
  verification job are implemented and reviewed.
- Repo B collaborator and workflow inventory has been reviewed; repository
  secrets exist only in Repo B and are not exposed to untrusted triggers.
- The read-only source PAT is restricted to Repo A and only the API permissions
  required by the implemented intake are granted.
- Manual release-tag governance is documented and followed; no claim is made
  that GitHub Free enforces tag immutability or required approvals.
- Public keyring and key lifecycle policy are independently trusted by the verifier.
- A real workflow run for an approved pre-release tag passes `build`, `sign`
  and the independent `verify` job.
- The signed artifact and workflow evidence are retained under the release
  evidence policy.

Until those items are evidenced, status remains **PARTIALLY IMPLEMENTED / NOT
OPERATIONALLY VERIFIED**. Local tests and unsigned local builds do not satisfy
these exit criteria.
