// @vitest-environment node
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const workflow = await readFile(
  resolve(
    process.cwd(),
    "../../.github/workflows/mysticos-signed-release-provenance.yml",
  ),
  "utf8",
);
const verifier = await readFile(
  resolve(process.cwd(), "scripts/verify-release-provenance-signature.mjs"),
  "utf8",
);

describe("signed release workflow enforcement", () => {
  it("builds only from the exact requested release tag and captures its full commit SHA", () => {
    expect(workflow).toContain("workflow_dispatch:");
    expect(workflow).toContain("ref: ${{ inputs.release_tag }}");
    expect(workflow).toContain(
      'git rev-parse "refs/tags/$RELEASE_TAG^{commit}"',
    );
    expect(workflow).toContain("git rev-parse HEAD");
    expect(workflow).toContain('echo "sha=$head_commit"');
    expect(workflow).toContain("npm ci");
    expect(workflow).toContain("npm run build");
  });

  it("emits an unsigned candidate with source, workflow-run and artifact identity metadata", () => {
    for (const field of [
      "schemaVersion: 1",
      "repository: process.env.GITHUB_REPOSITORY",
      "tag: process.env.RELEASE_TAG",
      "sourceRevision: process.env.SOURCE_REVISION",
      "workflowPath:",
      "workflowRunId: process.env.GITHUB_RUN_ID",
      "workflowRunAttempt: Number(process.env.GITHUB_RUN_ATTEMPT)",
      "workflowSha: process.env.GITHUB_WORKFLOW_SHA",
      "artifactName: process.env.ARTIFACT_NAME",
      "release-metadata/mysticos-build-integrity.json",
      "release-metadata/mysticos-build-provenance.json",
      "actions/upload-artifact@",
      "retention-days: 14",
    ]) {
      expect(workflow).toContain(field);
    }
  });

  it("contains no signing job, signing secret, keyring secret or signing Environment", () => {
    expect(workflow).not.toMatch(/^ {2}(sign|verify):/m);
    expect(workflow).not.toContain("MYSTICOS_RELEASE_SIGNING_PRIVATE_KEY_PEM");
    expect(workflow).not.toContain("MYSTICOS_TRUSTED_RELEASE_KEYRING_JSON");
    expect(workflow).not.toContain("mysticos-release-signing");
    expect(workflow).not.toContain("sign:release-provenance");
    expect(workflow).not.toContain("verify:release-provenance");
  });

  it("keeps the strict consumer verifier bound to trusted keyring and independent source revision", () => {
    expect(verifier).toContain("verifyIndependentBuildProvenance");
    expect(verifier).toContain("resolveTrustedReleaseKey");
    expect(verifier).toContain("MYSTICOS_EXPECTED_RELEASE_SOURCE_REVISION");
    expect(verifier).toContain(
      "MYSTICOS_RELEASE_ATTESTATION_PATH is required when strict signature verification is enabled.",
    );
    expect(verifier).toContain(
      "An independently supplied expected release source revision is required",
    );
  });
});
