import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const workflow = await readFile(
  resolve(process.cwd(), "../../.github/workflows/mysticos-signed-release-provenance.yml"),
  "utf8",
);
const verifier = await readFile(
  resolve(process.cwd(), "scripts/verify-release-provenance-signature.mjs"),
  "utf8",
);

describe("signed release workflow enforcement", () => {
  it("runs a separate verifier after the protected signing job", () => {
    expect(workflow).toMatch(/verify:\s*[\s\S]*?needs:\s*\[build, sign\]/);
    expect(workflow).toContain("mysticos-signed-release-${{ inputs.release_tag }}-${{ github.run_id }}");
    expect(workflow).toMatch(/verify:[\\s\\S]*?environment:\\r?\\n\\s+name: mysticos-release-signing/);
  });

  it("requires externally provisioned keyring and expected source revision", () => {
    expect(workflow).toContain("MYSTICOS_TRUSTED_RELEASE_KEYRING_JSON:");
    expect(workflow).toContain("MYSTICOS_EXPECTED_RELEASE_SOURCE_REVISION:");
    expect(workflow).toContain('MYSTICOS_REQUIRE_SIGNED_PROVENANCE: "1"');
  });

  it("independently verifies manifest and every emitted asset before accepting signature", () => {
    expect(verifier).toContain("verifyIndependentBuildProvenance");
    expect(verifier).toContain("resolveTrustedReleaseKey");
    expect(verifier).toContain("MYSTICOS_EXPECTED_RELEASE_SOURCE_REVISION");
    expect(verifier).toContain("Detached release attestation is missing.");
    expect(verifier).toContain("An independently supplied expected release source revision is required");
  });
});
