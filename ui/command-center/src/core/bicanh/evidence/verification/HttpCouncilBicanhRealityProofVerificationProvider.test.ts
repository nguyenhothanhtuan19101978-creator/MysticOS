
import { describe, expect, it, vi } from "vitest";
import { HttpCouncilBicanhRealityProofVerificationProvider } from "./HttpCouncilBicanhRealityProofVerificationProvider.js";

const ENDPOINT = "/__mysticos/council/reality-proof-verification";
const FINGERPRINT = "a".repeat(64);

const validVerification = {
  kind: "DURABLE_REALITY_PROOF_VERIFICATION",
  verified: true,
  integrityValid: true,
  proofValid: true,
  targetUrlValid: true,
  fingerprint: FINGERPRINT,
  expectedFingerprint: FINGERPRINT,
  verifiedAt: "2026-10-13T10:00:00.000Z",
  reasons: [
    "REALITY_PROOF_ATTESTATION_SIGNATURE_VALID",
  ],
};

function jsonResponse(
  body: unknown,
  status = 200,
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

function createProvider(response: Response) {
  const fetchImpl = vi.fn<typeof fetch>()
    .mockResolvedValue(response);

  return {
    fetchImpl,
    provider:
      new HttpCouncilBicanhRealityProofVerificationProvider({
        fetchImpl,
      }),
  };
}

describe("HttpCouncilBicanhRealityProofVerificationProvider", () => {
  it("sends a same-origin target-independent POST without caching or credentials", async () => {
    const { provider, fetchImpl } =
      createProvider(jsonResponse(validVerification));

    await expect(
      provider.verify("http://attacker.example/forged-target"),
    ).resolves.toEqual(validVerification);

    expect(fetchImpl).toHaveBeenCalledTimes(1);

    const [url, init] = fetchImpl.mock.calls[0];

    expect(url).toBe(ENDPOINT);
    expect(init?.method).toBe("POST");
    expect(init?.cache).toBe("no-store");
    expect(init?.credentials).toBe("same-origin");
    expect(init?.redirect).toBe("error");
    expect(
      new Headers(init?.headers).get("content-type"),
    ).toBe("application/json");

    expect(JSON.parse(String(init?.body))).toEqual({});
  });

  it("bounds the verifier response body before parsing JSON", async () => {
    const oversized = new Response(
      new ReadableStream<Uint8Array>({
        start(controller) {
          controller.enqueue(new Uint8Array(64 * 1024 + 1));
          controller.close();
        },
      }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
    const { provider } = createProvider(oversized);

    await expect(provider.verify()).rejects.toThrow(
      "Reality Proof verification response exceeded the size limit.",
    );
  });

  it("applies a bounded request timeout and rejects invalid timeout configuration", async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(
      jsonResponse(validVerification),
    );
    const provider = new HttpCouncilBicanhRealityProofVerificationProvider({
      fetchImpl,
      requestTimeoutMs: 5_000,
    });

    await provider.verify();
    expect(fetchImpl.mock.calls[0][1]?.signal).toBeInstanceOf(AbortSignal);

    expect(
      () =>
        new HttpCouncilBicanhRealityProofVerificationProvider({
          requestTimeoutMs: 500,
        }),
    ).toThrow(
      "Reality Proof browser request timeout must be between 1000 and 120000 ms.",
    );
  });

  it("returns null when the verifier has no result", async () => {
    const { provider } = createProvider(jsonResponse(null));

    await expect(
      provider.verify(),
    ).resolves.toBeNull();
  });

  it("rejects malformed verification responses", async () => {
    const { provider } = createProvider(
      jsonResponse({
        ...validVerification,
        fingerprint: "invalid",
      }),
    );

    await expect(
      provider.verify(),
    ).rejects.toThrow(
      "Reality Proof verification response is malformed.",
    );
  });

  it("rejects a verified result with inconsistent fingerprints", async () => {
    const { provider } = createProvider(
      jsonResponse({
        ...validVerification,
        expectedFingerprint: "b".repeat(64),
      }),
    );

    await expect(
      provider.verify(),
    ).rejects.toThrow(
      "Reality Proof response contains inconsistent verified state.",
    );
  });

  it("rejects a verified result without valid signature provenance", async () => {
    const { provider } = createProvider(
      jsonResponse({
        ...validVerification,
        reasons: ["REALITY_PROOF_VERIFIED"],
      }),
    );

    await expect(
      provider.verify(),
    ).rejects.toThrow(
      "Reality Proof response contains inconsistent verified state.",
    );
  });

  it("fails closed on HTTP errors and non-JSON responses", async () => {
    const httpFailure = createProvider(
      jsonResponse({ error: "unavailable" }, 503),
    );

    await expect(
      httpFailure.provider.verify(),
    ).rejects.toThrow(
      "Reality Proof verification endpoint returned HTTP 503.",
    );

    const htmlFailure = createProvider(
      new Response("<html>error</html>", {
        status: 200,
        headers: { "Content-Type": "text/html" },
      }),
    );

    await expect(
      htmlFailure.provider.verify(),
    ).rejects.toThrow(
      "Reality Proof endpoint did not return JSON.",
    );
  });

  it("ignores a legacy caller-supplied target selector", async () => {
    const { provider, fetchImpl } = createProvider(
      jsonResponse(validVerification),
    );

    await provider.verify("http://attacker.example/forged-target");

    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(JSON.parse(String(fetchImpl.mock.calls[0][1]?.body))).toEqual({});
  });

  it("rejects a non-contract endpoint", () => {
    expect(
      () =>
        new HttpCouncilBicanhRealityProofVerificationProvider({
          endpoint: "https://evil.example/collect",
        }),
    ).toThrow(
      "Reality Proof browser endpoint must be a same-origin path.",
    );
  });
});