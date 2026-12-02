# MysticOS Release Candidate Artifact Contract

Status: **P5.8.29 implementation — candidate workflow committed; operational run not yet verified.**

## Producer

Repository: `nguyenhothanhtuan19101978-creator/MysticOS`

Workflow: `.github/workflows/mysticos-signed-release-provenance.yml`

Trigger: manual `workflow_dispatch` with an existing `vX.Y.Z` release tag.

The workflow checks out the requested tag, confirms that the tag resolves to the exact checked-out commit, captures the full source SHA, runs `npm ci` and `npm run build`, then uploads an unsigned candidate. The build writes integrity and provenance metadata to `release-metadata/`, outside `dist/`. The schema-v2 manifest hashes every regular file in `dist/` with no exclusions; provenance binds the exact manifest bytes.

## Artifact layout

```text
release-candidate/
  release-candidate.json
  dist/
    index.html
    assets/...
  release-metadata/
    mysticos-build-integrity.json
    mysticos-build-provenance.json
```

Artifact name: `mysticos-candidate-<tag>-<run_id>-<run_attempt>`.

The metadata schema version 1 contains repository, tag, sourceRef, full sourceRevision, workflowPath, workflowSha, workflowRunId, workflowRunAttempt, artifactName and createdAt (UTC).

Metadata inside the artifact is a claim, not proof. The Signer must independently query GitHub and verify repository, workflow identity, run conclusion, run attempt, tag resolution, source SHA and artifact association before trusting any candidate field.

## Security boundary

- The MysticOS workflow has only `contents: read`.
- Checkout credentials are not persisted.
- Third-party actions are pinned to full commit SHAs.
- The workflow has no signing job, private-key reference, trusted-keyring secret or signing Environment.
- The candidate is unsigned and is not a GitHub Release or deployment.
- Artifact retention is 14 days; the operator must dispatch the Signer before expiration.
- Candidate contents are untrusted input. Never execute candidate code in a job with access to the signing key.

## Operational status

A workflow commit and enforcement test do not prove a successful GitHub Actions run. P5.8.29 is complete only after a real manual candidate build succeeds and its artifact is inspected. The next milestone is P5.8.30: independent run/artifact intake and fail-closed candidate validation in the private Signer repository.
