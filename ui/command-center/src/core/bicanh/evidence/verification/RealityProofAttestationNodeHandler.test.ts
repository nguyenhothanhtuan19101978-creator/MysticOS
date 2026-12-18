import type { IncomingMessage } from "node:http";
import { Readable } from "node:stream";
import { describe, expect, it, vi } from "vitest";
import { RealityProofAttestationNodeHandler } from "./RealityProofAttestationNodeHandler.js";

const ACCESS_TOKEN = "x".repeat(48);

function request(options: {
  method?: string;
  url?: string;
  authorization?: string;
  body?: string;
}) {
  const req = Readable.from(
    options.body ? [options.body] : [],
  ) as unknown as IncomingMessage;
  req.method = options.method ?? "POST";
  req.url = options.url ?? "/challenge";
  req.headers = { authorization: options.authorization };
  return req;
}

function response() {
  const headers = new Map<string, string>();
  return {
    statusCode: 200,
    body: "",
    headers,
    setHeader(name: string, value: string) {
      headers.set(name.toLowerCase(), value);
    },
    end(value: string) {
      this.body = value;
    },
  };
}

describe("RealityProofAttestationNodeHandler", () => {
  it("rejects missing authorization before issuing a challenge", async () => {
    const service = { issueChallenge: vi.fn(), captureAndAttest: vi.fn() };
    const handler = new RealityProofAttestationNodeHandler(
      service as never,
      ACCESS_TOKEN,
    );
    const res = response();
    await handler.handle(request({}), res as never);
    expect(res.statusCode).toBe(401);
    expect(service.issueChallenge).not.toHaveBeenCalled();
    expect(res.headers.get("cache-control")).toBe("no-store");
  });

  it("rejects an invalid bearer token", async () => {
    const service = { issueChallenge: vi.fn(), captureAndAttest: vi.fn() };
    const handler = new RealityProofAttestationNodeHandler(
      service as never,
      ACCESS_TOKEN,
    );
    const res = response();
    await handler.handle(
      request({ authorization: "Bearer wrong" }),
      res as never,
    );
    expect(res.statusCode).toBe(401);
    expect(service.issueChallenge).not.toHaveBeenCalled();
  });

  it("issues a challenge only for an authenticated POST", async () => {
    const service = {
      issueChallenge: vi.fn(async () => ({
        kind: "MYSTICOS_REALITY_PROOF_CHALLENGE",
        version: 1,
        nonce: "fresh-nonce",
        targetUrl: "https://mysticos.example.test/",
        expiresAt: "2026-10-12T10:00:30.000Z",
      })),
      captureAndAttest: vi.fn(),
    };
    const handler = new RealityProofAttestationNodeHandler(
      service as never,
      ACCESS_TOKEN,
    );
    const res = response();
    await handler.handle(
      request({ authorization: `Bearer ${ACCESS_TOKEN}` }),
      res as never,
    );
    expect(res.statusCode).toBe(201);
    expect(JSON.parse(res.body).nonce).toBe("fresh-nonce");
    expect(service.issueChallenge).toHaveBeenCalledTimes(1);
  });

  it("rejects a serialized screenshot response that exceeds the bounded response size", async () => {
    const service = {
      issueChallenge: vi.fn(),
      captureAndAttest: vi.fn(async () => ({
        artifact: { kind: "BROWSER_REALITY_PROOF_ARTIFACT" },
        screenshot: { imageData: "x".repeat(12 * 1024 * 1024) },
        attestation: { payload: {}, signature: "test" },
      })),
    };
    const handler = new RealityProofAttestationNodeHandler(
      service as never,
      ACCESS_TOKEN,
    );
    const res = response();
    await handler.handle(
      request({
        url: "/attest",
        authorization: `Bearer ${ACCESS_TOKEN}`,
        body: JSON.stringify({ nonce: "one-time-nonce" }),
      }),
      res as never,
    );
    expect(res.statusCode).toBe(500);
    expect(JSON.parse(res.body)).toEqual({
      error: "Reality Proof attestation response exceeded the size limit",
    });
    expect(res.headers.get("content-length")).toBe(
      String(Buffer.byteLength(res.body, "utf8")),
    );
  });

  it("rejects too-short configured access tokens", () => {
    expect(
      () => new RealityProofAttestationNodeHandler({} as never, "short"),
    ).toThrow(
      "Reality Proof handler access token must be at least 32 characters",
    );
  });
});
