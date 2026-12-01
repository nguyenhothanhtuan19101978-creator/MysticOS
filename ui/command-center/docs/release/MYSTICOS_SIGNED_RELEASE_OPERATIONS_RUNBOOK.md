# MysticOS Signed Release Operations Runbook

Status: operator procedure for P5.8.27. This document does not provision GitHub
settings, create secrets, generate keys, publish releases or prove that a
workflow run has succeeded.

## 1. Security boundaries

- Never commit, paste into chat, print in CI logs, or store in a repository
  variable the Ed25519 private key.
- The private key is used only by the protected
  `mysticos-release-signing` GitHub Environment.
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

Repository-level Actions secrets are available, but they can be referenced by
any workflow in the repository. Therefore they are not an acceptable storage
location for the long-lived production signing private key in this design.
Do not create `MYSTICOS_RELEASE_SIGNING_PRIVATE_KEY_PEM` as a repository
secret. Organization-level secrets are also not available to private
repositories on GitHub Free.

The current workflow still contains `environment: mysticos-release-signing`
and expects Environment secrets/variables. It is intentionally NOT ready for
a signed release on this plan. Do not run the signing workflow or interpret
an implicitly created Environment as protected.

The approved path for this plan is external KMS/HSM signing with GitHub OIDC:
GitHub Actions receives short-lived identity credentials, while the private
key remains non-exportable in the external key service. The exact provider,
OIDC trust conditions, signing API adapter and independent verifier integration
must be selected and reviewed before changing the workflow. Until then, keep
production signing disabled and fail-closed.

## 3. Generate and register the Ed25519 key

Generate the key pair using an approved key-management process on a trusted
operator machine or KMS/HSM workflow. The required encodings are:

- Private key: Ed25519 PKCS#8 PEM.
- Public key: Ed25519 SubjectPublicKeyInfo (SPKI) PEM.

Do not generate or upload a key through a repository file, commit, issue,
pull request, chat message or CI log. Keep an encrypted, access-controlled
backup and document the recovery owner before enabling production signing.

Choose a stable key ID, for example
`mysticos-release-ed25519-2026-01`. The ID must match the keyring entry and
the Environment variable exactly.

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

## 5. Signing configuration — blocked pending external KMS/HSM

Do not configure signing secrets on GitHub Free for this private repository.
In particular, do not store the Ed25519 private key as a repository secret:
repository secrets are available to all workflows in the repository and do
not provide an Environment approval boundary.

Before enabling signing, select an external KMS/HSM provider that supports
the required Ed25519 signing operation and GitHub Actions OIDC federation.
Then implement and test all of the following:

- A narrowly scoped OIDC trust policy bound to this repository, the exact
  workflow identity, and the approved release tag/ref conditions.
- A signer adapter that requests a short-lived cloud identity and asks the
  KMS/HSM to sign the exact attestation bytes without exporting the private
  key.
- A key ID/public-key mapping that remains independently trusted by the
  verifier, with lifecycle checks for active, retired and revoked keys.
- An independent verification job that downloads the transferred artifact
  and verifies the signature, expected source revision, integrity manifest
  and every emitted asset.
- Negative tests proving that untrusted refs, other workflows, missing OIDC
  claims, wrong key IDs and tampered artifacts fail closed.

The expected source revision must continue to come from the build job and
must not be operator-overridable. Do not weaken strict mode to make a dry-run
pass. Provider-specific setup instructions belong in a follow-up runbook
revision after the provider is selected.

## 6. Protect release tags

Create a repository ruleset or equivalent tag protection for the release tag
pattern `v*`:

- Restrict tag creation to the release-authorized maintainers or automation.
- Block tag updates and deletion after creation.
- Require review/approval for changes to release workflow and signing policy.
- Ensure the workflow is run against an existing tag that resolves to the
  intended reviewed commit.

The workflow independently checks the v-prefixed semantic-version format and
that the checked-out commit is exactly the requested tag. A protected tag
rule must be configured in GitHub; the YAML workflow cannot create that rule.

## 7. First signed dry-run

Only after the external KMS/HSM integration, OIDC trust policy, independent
verifier and tag governance have been implemented and independently reviewed:

1. Select a reviewed release candidate commit.
2. Create an approved pre-release tag such as `v0.0.0-rc.1` (use the next
   unused version in the repository; do not overwrite an existing tag).
3. Open Actions → MysticOS Signed Release Provenance → Run workflow.
4. Supply the exact existing pre-release tag.
5. Confirm the workflow identity is accepted by the external KMS/HSM trust policy; there is no GitHub Environment approval gate on GitHub Free + private.
6. Confirm all three jobs pass:
   - `build`: validates the tag, builds and uploads the immutable unsigned
     artifact.
   - `sign`: checks the private/public key match, validates the key lifecycle,
     independently verifies provenance and assets, signs and verifies the
     detached attestation, then uploads the signed artifact.
   - `verify`: on a separate runner, downloads the transferred signed
     artifact and independently checks the trusted signature, source revision,
     integrity manifest, asset inventory and every emitted JS/CSS asset.
7. Record the workflow URL, run ID, tag, source commit, key ID, artifact name,
   approver and all three job results in the release evidence record.
8. Confirm that no GitHub Release was published and no deployment occurred.

A failed or skipped job means the dry-run failed. Do not bypass environment
approval, weaken strict mode, replace the keyring with an artifact-supplied
key, or manually mark the release as verified.

## 8. Rotation and incident response

For planned rotation:

1. Generate a new Ed25519 pair in the approved key-management system.
2. Add the new public key as the only `active` key and change the Environment
   key ID and private-key secret together under an approved change.
3. Change the previous key to `retired` with a documented `verifyUntil`
   deadline if historical signatures must remain verifiable.
4. Run the full signed dry-run and verify both current and retained historical
   artifacts as applicable.
5. Remove retired public keys only after the retention and evidence policy
   permits it.

For suspected private-key compromise, stop signing immediately, revoke the
affected key in the externally controlled keyring, replace the signing secret,
and investigate all artifacts signed by that key. Revoked keys are rejected
even if their former validity period has not ended. Preserve incident evidence
and do not silently re-sign or overwrite an existing attestation.

## 9. Exit criteria and evidence boundary

P5.8.27 operational dry-run is complete only when all of the following are
recorded:

- External KMS/HSM is provisioned with non-exportable Ed25519 private key custody and a documented recovery owner.
- GitHub OIDC trust is restricted to the exact repository, workflow identity and approved release refs, and negative tests prove unrelated workflows/refs cannot sign.
- Release tag governance is active and tested independently of GitHub Environment rules.
- Public keyring and key lifecycle policy are independently trusted by the verifier.
- A real workflow run for an approved pre-release tag passes `build`, `sign`
  and the independent `verify` job.
- The signed artifact and workflow evidence are retained under the release
  evidence policy.

Until those items are evidenced, status remains **IMPLEMENTED / NOT
OPERATIONALLY VERIFIED**. Local tests and unsigned local builds do not satisfy
these exit criteria.
