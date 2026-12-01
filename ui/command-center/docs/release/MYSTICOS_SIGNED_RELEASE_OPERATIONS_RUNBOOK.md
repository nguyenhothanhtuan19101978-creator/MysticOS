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

## 2. Create and protect the GitHub Environment

In repository Settings → Environments:

1. Create an environment named exactly `mysticos-release-signing`.
2. Configure required reviewers and prevent self-review where the repository
   plan/settings support it. Select the smallest responsible reviewer group.
3. Restrict deployment branches/tags to approved release tags (for example
   `v*`) where the environment rules support that restriction.
4. Do not allow arbitrary branches or pull-request refs to receive signing
   secrets.
5. Record the environment owner, security approver, reviewer group and
   emergency contact in the organization's access-control record.

The workflow currently references this exact environment in both `sign` and
`verify`. Both jobs therefore require the environment to be available and
approved according to its protection rules.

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

## 5. Configure Environment secrets and variables

In Settings → Environments → `mysticos-release-signing`:

**Environment secrets**

- `MYSTICOS_RELEASE_SIGNING_PRIVATE_KEY_PEM`: complete private PKCS#8 PEM.
- `MYSTICOS_TRUSTED_RELEASE_KEYRING_JSON`: complete JSON keyring containing
  public keys only.

**Environment variable**

- `MYSTICOS_RELEASE_SIGNING_KEY_ID`: exact active key ID from the keyring.

Do not put the private key in an Environment variable, repository variable,
repository secret shared with unprotected workflows, or plaintext file in
the repository. The workflow supplies the expected source revision from the
build job; operators must not override it manually.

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

After the environment, secrets, variable, reviewer protection and tag rules
have been independently checked:

1. Select a reviewed release candidate commit.
2. Create an approved pre-release tag such as `v0.0.0-rc.1` (use the next
   unused version in the repository; do not overwrite an existing tag).
3. Open Actions → MysticOS Signed Release Provenance → Run workflow.
4. Supply the exact existing pre-release tag.
5. Approve the protected environment deployment when requested.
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

- Environment exists with required protection and restricted deployment refs.
- Release tag ruleset is active and tested.
- Private key custody and recovery owner are documented outside the repository.
- Environment secrets and key ID variable are provisioned and independently
  reviewed without exposing their values.
- A real workflow run for an approved pre-release tag passes `build`, `sign`
  and the independent `verify` job.
- The signed artifact and workflow evidence are retained under the release
  evidence policy.

Until those items are evidenced, status remains **IMPLEMENTED / NOT
OPERATIONALLY VERIFIED**. Local tests and unsigned local builds do not satisfy
these exit criteria.
