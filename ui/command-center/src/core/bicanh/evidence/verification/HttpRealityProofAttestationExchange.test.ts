import { describe, expect, it, vi } from "vitest";
import { HttpRealityProofAttestationExchange } from "./HttpRealityProofAttestationExchange.js";
import { createRealityProofTestScreenshot } from "./testing/createRealityProofTestScreenshot.js";

const BASE_URL = "http://127.0.0.1:5174/__mysticos/reality-proof";
const TOKEN = "server-only-test-token-".repeat(2);

function jsonResponse(value: unknown, status: number): Response {
  return new Response(JSON.stringify(value), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}

const challenge = {
  kind: "MYSTICOS_REALITY_PROOF_CHALLENGE",
  version: 1,
  nonce: "fresh-single-use-challenge",
  targetUrl: "https://mysticos.example.test/",
  expiresAt: "2026-10-12T10:00:30.000Z",
};

const screenshotImageData = createRealityProofTestScreenshot().imageData;
const runtimeObservation = {
  capturedAt: "2026-10-12T10:00:00.000Z",
  source: { url: challenge.targetUrl, route: "/", title: "test" },
  document: { readyState: "complete", hasBody: true, bodyChildCount: 1 },
  runtime: { userAgent: "test-agent", online: true },
  rendering: {
    hasRenderableSurface: true,
    reality3D: {
      canvasPresent: false,
      ready: false,
      livingScenePresent: false,
    },
  },
  health: { errors: [], warnings: [] },
};

const attestedResult = {
  runtimeObservation,
  artifact: {
    kind: "BROWSER_REALITY_PROOF_ARTIFACT",
    version: "1.0",
    url: challenge.targetUrl,
  },
  screenshot: {
    imageData: screenshotImageData,
    mimeType: "image/png",
    url: challenge.targetUrl,
    title: "test",
    capturedAt: "2026-10-12T10:00:00.000Z",
    viewport: { width: 1280, height: 720 },
  },
  attestation: {
    payload: {
      kind: "MYSTICOS_REALITY_PROOF_ATTESTATION",
      version: 3,
      nonce: challenge.nonce,
      targetUrl: challenge.targetUrl,
      capturedAt: "2026-10-12T10:00:00.000Z",
      artifactDigest: "a".repeat(64),
      screenshotDigest: "b".repeat(64),
      runtimeObservationDigest: "c".repeat(64),
      verifierVersion: "test-verifier/1",
    },
    signature: "test-signature",
  },
};

describe("HttpRealityProofAttestationExchange", () => {
  it("posts to the fixed challenge route with no-store and server-side bearer auth", async () => {
    const fetchImpl = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(jsonResponse(challenge, 201));
    const exchange = new HttpRealityProofAttestationExchange({
      baseUrl: BASE_URL,
      accessToken: TOKEN,
      fetchImpl,
    });

    await expect(exchange.issueChallenge()).resolves.toEqual(challenge);

    const [requestedUrl, init] = fetchImpl.mock.calls[0];
    expect(String(requestedUrl)).toBe(`${BASE_URL}/challenge`);
    expect(init?.method).toBe("POST");
    expect(init?.redirect).toBe("error");
    expect(init?.cache).toBe("no-store");
    expect(new Headers(init?.headers).get("authorization")).toBe(
      `Bearer ${TOKEN}`,
    );
    expect(new Headers(init?.headers).get("cache-control")).toBe("no-store");
    expect(init?.body).toBeUndefined();
  });

  it("posts only the supplied nonce to the fixed attest route", async () => {
    const fetchImpl = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(jsonResponse(attestedResult, 200));
    const exchange = new HttpRealityProofAttestationExchange({
      baseUrl: BASE_URL,
      accessToken: TOKEN,
      fetchImpl,
    });

    await expect(exchange.captureAndAttest(challenge.nonce)).resolves.toEqual(
      attestedResult,
    );

    const [requestedUrl, init] = fetchImpl.mock.calls[0];
    expect(String(requestedUrl)).toBe(`${BASE_URL}/attest`);
    expect(init?.method).toBe("POST");
    expect(JSON.parse(String(init?.body))).toEqual({ nonce: challenge.nonce });
    expect(new Headers(init?.headers).get("content-type")).toBe(
      "application/json",
    );
  });

  it("cancels the upstream response stream when the byte limit is exceeded", async () => {
    let streamCancelled = false;
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new Uint8Array(12 * 1024 * 1024 + 1));
      },
      cancel() {
        streamCancelled = true;
      },
    });
    const response = new Response(body, {
      status: 201,
      headers: { "Content-Type": "application/json" },
    });
    expect(response.headers.get("content-length")).toBeNull();
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValueOnce(response);
    const exchange = new HttpRealityProofAttestationExchange({
      baseUrl: BASE_URL,
      accessToken: TOKEN,
      fetchImpl,
    });

    await expect(exchange.issueChallenge()).rejects.toThrow(
      "Reality Proof verifier returned malformed or oversized JSON",
    );
    expect(streamCancelled).toBe(true);
  });

  it("enforces the streamed response limit without relying on Content-Length", async () => {
    const json = JSON.stringify(challenge);
    const padding = new Uint8Array(
      12 * 1024 * 1024 + 1 - Buffer.byteLength(json),
    ).fill(0x20);
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new TextEncoder().encode(json));
        controller.enqueue(padding);
        controller.close();
      },
    });
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValueOnce(
      new Response(body, {
        status: 201,
        headers: { "Content-Type": "application/json" },
      }),
    );
    const exchange = new HttpRealityProofAttestationExchange({
      baseUrl: BASE_URL,
      accessToken: TOKEN,
      fetchImpl,
    });

    await expect(exchange.issueChallenge()).rejects.toThrow(
      "Reality Proof verifier returned malformed or oversized JSON",
    );
  });
  it("rejects an attestation response whose declared length exceeds the bounded limit", async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValueOnce(
      new Response("{}", {
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Content-Length": String(12 * 1024 * 1024 + 1),
        },
      }),
    );
    const exchange = new HttpRealityProofAttestationExchange({
      baseUrl: BASE_URL,
      accessToken: TOKEN,
      fetchImpl,
    });

    await expect(exchange.captureAndAttest(challenge.nonce)).rejects.toThrow(
      "Reality Proof verifier returned malformed or oversized JSON",
    );
  });

  it("rejects non-loopback HTTP endpoints to avoid sending the token in cleartext", () => {
    expect(
      () =>
        new HttpRealityProofAttestationExchange({
          baseUrl: "http://verifier.example.test/__mysticos/reality-proof",
          accessToken: TOKEN,
          fetchImpl: fetch,
        }),
    ).toThrow("Remote Reality Proof verifier endpoints require HTTPS");
  });

  it("requires the fixed endpoint path, no URL credentials, and a sufficiently long token", () => {
    expect(
      () =>
        new HttpRealityProofAttestationExchange({
          baseUrl:
            "https://user:password@verifier.example.test/__mysticos/reality-proof",
          accessToken: TOKEN,
          fetchImpl: fetch,
        }),
    ).toThrow(
      "Reality Proof verifier URL must use the fixed verifier endpoint",
    );

    expect(
      () =>
        new HttpRealityProofAttestationExchange({
          baseUrl: "https://verifier.example.test/other",
          accessToken: TOKEN,
          fetchImpl: fetch,
        }),
    ).toThrow(
      "Reality Proof verifier URL must use the fixed verifier endpoint",
    );

    expect(
      () =>
        new HttpRealityProofAttestationExchange({
          baseUrl: BASE_URL,
          accessToken: "too-short",
          fetchImpl: fetch,
        }),
    ).toThrow(
      "Reality Proof verifier access token must be at least 32 characters",
    );
  });

  it("rejects malformed challenge responses", async () => {
    const fetchImpl = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(jsonResponse({ ...challenge, nonce: "" }, 201));
    const exchange = new HttpRealityProofAttestationExchange({
      baseUrl: BASE_URL,
      accessToken: TOKEN,
      fetchImpl,
    });

    await expect(exchange.issueChallenge()).rejects.toThrow(
      "Reality Proof verifier returned an invalid challenge",
    );
  });

  it.each(["application/jsonp", "application/jsonx"])(
    "rejects JSON-prefixed non-JSON MIME type %s",
    async (contentType) => {
      const fetchImpl = vi.fn<typeof fetch>().mockResolvedValueOnce(
        new Response(JSON.stringify(challenge), {
          status: 201,
          headers: { "Content-Type": contentType },
        }),
      );
      const exchange = new HttpRealityProofAttestationExchange({
        baseUrl: BASE_URL,
        accessToken: TOKEN,
        fetchImpl,
      });

      await expect(exchange.issueChallenge()).rejects.toThrow(
        "Reality Proof verifier response was not JSON",
      );
    },
  );
  it("rejects unexpected HTTP status without exposing the remote response body", async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValueOnce(
      new Response("private-server-error-details", {
        status: 500,
        headers: { "Content-Type": "text/plain" },
      }),
    );
    const exchange = new HttpRealityProofAttestationExchange({
      baseUrl: BASE_URL,
      accessToken: TOKEN,
      fetchImpl,
    });

    await expect(exchange.issueChallenge()).rejects.toThrow(
      "Reality Proof verifier request returned HTTP 500",
    );
  });
  it.each([
    "https://verifier.example.test/__mysticos/reality-proof",
    "https://localhost/__mysticos/reality-proof",
    "https://127.0.0.1:5174/__mysticos/reality-proof",
    "http://localhost/__mysticos/reality-proof",
    "http://[::1]:5174/__mysticos/reality-proof",
  ])(
    "accepts secure or loopback verifier URL %s without following redirects",
    async (baseUrl) => {
      const fetchImpl = vi
        .fn<typeof fetch>()
        .mockResolvedValueOnce(jsonResponse(challenge, 201));
      const exchange = new HttpRealityProofAttestationExchange({
        baseUrl,
        accessToken: TOKEN,
        fetchImpl,
      });

      await expect(exchange.issueChallenge()).resolves.toEqual(challenge);
      const [requestedUrl, init] = fetchImpl.mock.calls[0];
      expect(String(requestedUrl)).toBe(`${baseUrl}/challenge`);
      expect(init?.redirect).toBe("error");
      expect(new Headers(init?.headers).get("authorization")).toBe(
        `Bearer ${TOKEN}`,
      );
    },
  );
});
