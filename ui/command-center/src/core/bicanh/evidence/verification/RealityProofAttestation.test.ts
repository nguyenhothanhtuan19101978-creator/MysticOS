import { generateKeyPairSync } from "node:crypto";
import { describe, expect, it } from "vitest";
import type { BrowserRealityProofArtifact } from "../artifact/BrowserRealityProofArtifactContract.js";
import {
  signRealityProofAttestation,
  verifyRealityProofAttestation,
} from "./RealityProofAttestation.js";
import { createRealityProofTestScreenshot } from "./testing/createRealityProofTestScreenshot.js";

const { privateKey, publicKey } = generateKeyPairSync("rsa", {
  modulusLength: 2048,
  privateKeyEncoding: { type: "pkcs8", format: "pem" },
  publicKeyEncoding: { type: "spki", format: "pem" },
});

const runtimeObservation = {
  capturedAt: "2026-10-12T10:00:00.000Z",
  source: {
    url: "https://mysticos.example.test/",
    route: "/",
    title: "MysticOS test target",
  },
  document: {
    readyState: "complete" as const,
    hasBody: true,
    bodyChildCount: 1,
  },
  runtime: { userAgent: "test-agent", online: true },
  rendering: {
    hasRenderableSurface: true,
    reality3D: {
      canvasPresent: false,
      ready: false,
      livingScenePresent: false,
    },
  },
  health: { errors: [] as string[], warnings: [] as string[] },
};

const now = Date.parse("2026-10-12T10:00:00.000Z");

const screenshotImageData = createRealityProofTestScreenshot().imageData;
const artifact: BrowserRealityProofArtifact = {
  kind: "BROWSER_REALITY_PROOF_ARTIFACT",
  version: "1.0",
  proofId: "attestation-test",
  valid: true,
  source: "REAL_BROWSER_SCREENSHOT",
  url: "https://mysticos.example.test/",
  title: "MysticOS test target",
  capturedAt: "2026-10-12T09:59:30.000Z",
  content: {
    visibleText: "test",
    headings: ["test"],
    counts: { headings: 1, interactive: 0, totalElements: 1 },
  },
  viewport: { width: 1280, height: 720 },
  realityState: "OBSERVED",
  confidence: "HIGH",
  signals: ["REAL_SCREENSHOT_PRESENT"],
  proof: {
    screenshotPresent: true,
    pngSignatureValid: true,
    viewportValid: true,
    browserRealityReachable: true,
    evidenceAccepted: true,
  },
};

function createPngChunk(type: string, data: Buffer): Buffer {
  const chunk = Buffer.alloc(12 + data.length);
  chunk.writeUInt32BE(data.length, 0);
  chunk.write(type, 4, "ascii");
  data.copy(chunk, 8);
  const crcEnd = 8 + data.length;
  let crc = 0xffffffff;
  for (const byte of chunk.subarray(4, crcEnd)) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc & 1) === 1 ? 0xedb88320 ^ (crc >>> 1) : crc >>> 1;
    }
  }
  chunk.writeUInt32BE((crc ^ 0xffffffff) >>> 0, crcEnd);
  return chunk;
}
function signed(imageData = screenshotImageData) {
  return signRealityProofAttestation(artifact, {
    nonce: "one-time-nonce",
    targetUrl: artifact.url,
    screenshotImageData: imageData,
    runtimeObservation,
    capturedAt: artifact.capturedAt,
    verifierVersion: "test-verifier/1",
    privateKey,
  });
}

const options = {
  publicKey,
  expectedNonce: "one-time-nonce",
  expectedTargetUrl: artifact.url,
  screenshotImageData,
  runtimeObservation,
  maxAgeMs: 60_000,
  nowMs: now,
};

describe("RealityProofAttestation", () => {
  it("signs and verifies a target-bound, fresh artifact", () => {
    expect(verifyRealityProofAttestation(artifact, signed(), options)).toBe(
      true,
    );
  });

  it("rejects a nonce mismatch", () => {
    expect(() =>
      verifyRealityProofAttestation(artifact, signed(), {
        ...options,
        expectedNonce: "different-nonce",
      }),
    ).toThrow("Reality Proof attestation nonce mismatch");
  });

  it("rejects a target mismatch", () => {
    expect(() =>
      verifyRealityProofAttestation(artifact, signed(), {
        ...options,
        expectedTargetUrl: "https://other.example.test/",
      }),
    ).toThrow("Reality Proof attestation target mismatch");
  });

  it("rejects an artifact changed after signing", () => {
    const changed = { ...artifact, title: "changed after signing" };
    expect(() =>
      verifyRealityProofAttestation(changed, signed(), options),
    ).toThrow("Reality Proof artifact digest mismatch");
  });

  it("rejects a screenshot changed after signing", () => {
    expect(() =>
      verifyRealityProofAttestation(artifact, signed(), {
        ...options,
        screenshotImageData: createRealityProofTestScreenshot({ colorType: 6 })
          .imageData,
      }),
    ).toThrow("Reality Proof screenshot digest mismatch");
  });

  it("rejects malformed PNG evidence", () => {
    expect(() =>
      verifyRealityProofAttestation(artifact, signed(), {
        ...options,
        screenshotImageData: "data:image/png;base64,YWJj",
      }),
    ).toThrow("Reality Proof screenshot PNG is invalid");
  });

  it("rejects a PNG chunk with an invalid CRC", () => {
    const corrupted = Buffer.from(
      screenshotImageData.slice("data:image/png;base64,".length),
      "base64",
    );
    corrupted[corrupted.length - 1] =
      (corrupted[corrupted.length - 1] ?? 0) ^ 1;

    expect(() =>
      verifyRealityProofAttestation(artifact, signed(), {
        ...options,
        screenshotImageData: `data:image/png;base64,${corrupted.toString("base64")}`,
      }),
    ).toThrow("Reality Proof screenshot PNG chunk is invalid");
  });

  it("accepts a valid PLTE chunk before IDAT", () => {
    const prefix = "data:image/png;base64,";
    const png = Buffer.from(screenshotImageData.slice(prefix.length), "base64");
    const ihdrEnd = 8 + 12 + png.readUInt32BE(8);
    const palette = createPngChunk("PLTE", Buffer.from([0x12, 0x34, 0x56]));
    const withPalette = Buffer.concat([
      png.subarray(0, ihdrEnd),
      palette,
      png.subarray(ihdrEnd),
    ]);
    expect(() => signed(prefix + withPalette.toString("base64"))).not.toThrow();
  });

  it("rejects duplicate PLTE chunks", () => {
    const prefix = "data:image/png;base64,";
    const png = Buffer.from(screenshotImageData.slice(prefix.length), "base64");
    const ihdrEnd = 8 + 12 + png.readUInt32BE(8);
    const palette = createPngChunk("PLTE", Buffer.from([0x12, 0x34, 0x56]));
    const duplicated = Buffer.concat([
      png.subarray(0, ihdrEnd),
      palette,
      palette,
      png.subarray(ihdrEnd),
    ]);
    expect(() => signed(prefix + duplicated.toString("base64"))).toThrow(
      "Reality Proof screenshot PNG contains multiple PLTE chunks",
    );
  });

  it("rejects a PLTE chunk after IDAT", () => {
    const prefix = "data:image/png;base64,";
    const png = Buffer.from(screenshotImageData.slice(prefix.length), "base64");
    const ihdrEnd = 8 + 12 + png.readUInt32BE(8);
    const idatEnd = ihdrEnd + 12 + png.readUInt32BE(ihdrEnd);
    const palette = createPngChunk("PLTE", Buffer.from([0x12, 0x34, 0x56]));
    const misplaced = Buffer.concat([
      png.subarray(0, idatEnd),
      palette,
      png.subarray(idatEnd),
    ]);
    expect(() => signed(prefix + misplaced.toString("base64"))).toThrow(
      "Reality Proof screenshot PNG PLTE chunk must precede IDAT",
    );
  });

  it.each([0, 2, 771])(
    "rejects PLTE chunks with invalid length %i",
    (length) => {
      const prefix = "data:image/png;base64,";
      const png = Buffer.from(
        screenshotImageData.slice(prefix.length),
        "base64",
      );
      const ihdrEnd = 8 + 12 + png.readUInt32BE(8);
      const palette = createPngChunk("PLTE", Buffer.alloc(length));
      const malformed = Buffer.concat([
        png.subarray(0, ihdrEnd),
        palette,
        png.subarray(ihdrEnd),
      ]);
      expect(() => signed(prefix + malformed.toString("base64"))).toThrow(
        "Reality Proof screenshot PNG PLTE chunk length is invalid",
      );
    },
  );

  it("rejects a PNG containing an unknown critical chunk", () => {
    const prefix = "data:image/png;base64,";
    const png = Buffer.from(screenshotImageData.slice(prefix.length), "base64");
    const unknownChunk = Buffer.alloc(12);
    unknownChunk.writeUInt32BE(0, 0);
    unknownChunk.write("ABCD", 4, "ascii");
    let crc = 0xffffffff;
    for (const byte of unknownChunk.subarray(4, 8)) {
      crc ^= byte;
      for (let bit = 0; bit < 8; bit += 1) {
        crc = (crc & 1) === 1 ? 0xedb88320 ^ (crc >>> 1) : crc >>> 1;
      }
    }
    unknownChunk.writeUInt32BE((crc ^ 0xffffffff) >>> 0, 8);
    const firstChunkEnd = 8 + 12 + png.readUInt32BE(8);
    const pngWithUnknownCriticalChunk = Buffer.concat([
      png.subarray(0, firstChunkEnd),
      unknownChunk,
      png.subarray(firstChunkEnd),
    ]);
    const imageData = prefix + pngWithUnknownCriticalChunk.toString("base64");

    expect(() =>
      signRealityProofAttestation(artifact, {
        nonce: "one-time-nonce",
        targetUrl: artifact.url,
        screenshotImageData: imageData,
        runtimeObservation,
        capturedAt: artifact.capturedAt,
        verifierVersion: "test-verifier/1",
        privateKey,
      }),
    ).toThrow(
      "Reality Proof screenshot PNG contains unsupported critical chunk",
    );
  });

  it("rejects screenshot data beyond the configured PNG byte budget", () => {
    const oversized = `data:image/png;base64,${"A".repeat(11_184_816)}`;
    expect(() =>
      verifyRealityProofAttestation(artifact, signed(), {
        ...options,
        screenshotImageData: oversized,
      }),
    ).toThrow("Reality Proof screenshot PNG is malformed or oversized");
  });

  it("rejects screenshot dimensions that do not match the artifact", () => {
    expect(() =>
      verifyRealityProofAttestation(artifact, signed(), {
        ...options,
        screenshotImageData: createRealityProofTestScreenshot({
          width: 640,
          height: 360,
        }).imageData,
      }),
    ).toThrow("Reality Proof screenshot dimensions do not match artifact");
  });

  it("rejects a stale attestation", () => {
    expect(() =>
      verifyRealityProofAttestation(artifact, signed(), {
        ...options,
        nowMs: now + 120_000,
      }),
    ).toThrow("Reality Proof attestation is stale or from the future");
  });

  it("refuses to sign an artifact whose target differs from the requested target", () => {
    expect(() =>
      signRealityProofAttestation(artifact, {
        nonce: "one-time-nonce",
        targetUrl: "https://other.example.test/",
        screenshotImageData,
        runtimeObservation,
        capturedAt: artifact.capturedAt,
        verifierVersion: "test-verifier/1",
        privateKey,
      }),
    ).toThrow(
      "Reality Proof artifact target does not match attestation target",
    );
  });

  it("refuses to sign an artifact with failed proof flags", () => {
    const failedArtifact = {
      ...artifact,
      proof: { ...artifact.proof, pngSignatureValid: false },
    };
    expect(() =>
      signRealityProofAttestation(failedArtifact, {
        nonce: "one-time-nonce",
        targetUrl: artifact.url,
        screenshotImageData,
        runtimeObservation,
        capturedAt: artifact.capturedAt,
        verifierVersion: "test-verifier/1",
        privateKey,
      }),
    ).toThrow("Reality Proof artifact has failed proof checks");
  });

  it("rejects an invalid signature", () => {
    const result = signed();
    expect(() =>
      verifyRealityProofAttestation(
        artifact,
        { ...result, signature: "invalid-signature" },
        options,
      ),
    ).toThrow("Reality Proof attestation signature is invalid");
  });
});
