import { describe, expect, it } from "vitest";
import {
  EVIDENCE_ARTIFACT_KINDS,
  EVIDENCE_CONTRACT_VERSION,
  EVIDENCE_SOURCE_KINDS,
  deriveEvidenceStatus,
  isEvidenceBundleComplete,
} from "./EvidenceContract.js";

describe("MCK-BI-CANH-EVIDENCE-001 Evidence Contract", () => {
  it("defines the extensible source vocabulary", () => {
    expect(EVIDENCE_SOURCE_KINDS).toContain("mysticos-runtime");
    expect(EVIDENCE_SOURCE_KINDS).toContain("web");
    expect(EVIDENCE_SOURCE_KINDS).toContain("public-platform");
    expect(EVIDENCE_SOURCE_KINDS).toContain("api");
  });

  it("defines the core evidence artifacts", () => {
    expect(EVIDENCE_ARTIFACT_KINDS).toEqual([
      "content",
      "runtime-state",
      "screenshot",
      "metadata",
      "manifest",
    ]);
  });

  it("uses an explicit contract version", () => {
    expect(EVIDENCE_CONTRACT_VERSION).toBe("1.0.0");
  });

  it("marks failed evidence when a capture check fails", () => {
    expect(
      deriveEvidenceStatus([{ name: "runtime", status: "fail" }], []),
    ).toBe("failed");
  });

  it("marks partial evidence when checks were not run", () => {
    expect(
      deriveEvidenceStatus([{ name: "screenshot", status: "not-run" }], []),
    ).toBe("partial");
  });

  it("accepts a complete five-artifact bundle", () => {
    const result = {
      evidenceId: "test-001",
      contractVersion: EVIDENCE_CONTRACT_VERSION,
      status: "complete" as const,
      capturedAt: new Date().toISOString(),
      checkpoint: { id: "MCK-BI-CANH-EVIDENCE-001", name: "Evidence Contract" },
      source: {
        id: "mysticos-localhost",
        kind: "mysticos-runtime" as const,
        name: "MysticOS Runtime",
        provenance: {
          capturedAt: new Date().toISOString(),
          method: "browser-runtime",
          locator: { uri: "http://localhost:5173/" },
        },
      },
      artifacts: [
        {
          name: "content.txt",
          relativePath: "content.txt",
          mediaType: "text/plain",
        },
        {
          name: "state.json",
          relativePath: "state.json",
          mediaType: "application/json",
        },
        {
          name: "screenshot.png",
          relativePath: "screenshot.png",
          mediaType: "image/png",
        },
        {
          name: "metadata.json",
          relativePath: "metadata.json",
          mediaType: "application/json",
        },
        {
          name: "manifest.txt",
          relativePath: "manifest.txt",
          mediaType: "text/plain",
        },
      ],
      checks: [
        { name: "runtime", status: "pass" as const },
        { name: "content", status: "pass" as const },
        { name: "screenshot", status: "pass" as const },
        { name: "metadata", status: "pass" as const },
        { name: "manifest", status: "pass" as const },
      ],
      failures: [],
    };

    expect(isEvidenceBundleComplete(result)).toBe(true);
  });
});
