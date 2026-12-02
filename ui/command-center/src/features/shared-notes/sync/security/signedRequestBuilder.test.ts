import { describe, expect, it, vi } from "vitest";
import { sha256Hex } from "./canonicalRequest";
import {
  buildProtectedRequestHeaders,
  createChallengeRequestPayload,
} from "./signedRequestBuilder";

const deviceId = "11111111-1111-4111-8111-111111111111";
const challenge = {
  challengeId: "22222222-2222-4222-8222-222222222222",
  nonce: "A".repeat(43),
  expiresAt: "2030-01-01T00:01:00.000Z",
};
const pushBody = new TextEncoder().encode(JSON.stringify({
  schemaVersion: 1,
  workspaceId: "33333333-3333-4333-8333-333333333333",
  operations: [],
}));

describe("signed request builder", () => {
  it("creates the exact challenge request payload bound to the raw Push bytes", async () => {
    const payload = await createChallengeRequestPayload({
      deviceId,
      method: "POST",
      pathAndQuery: "/v1/sync/push",
      body: pushBody,
    });
    expect(payload).toEqual({
      schemaVersion: 1,
      deviceId,
      method: "POST",
      pathAndQuery: "/v1/sync/push",
      bodySha256: await sha256Hex(pushBody),
    });
    expect(payload.bodySha256).toMatch(/^[0-9a-f]{64}$/);
  });

  it("uses the empty-byte digest for Pull", async () => {
    const payload = await createChallengeRequestPayload({
      deviceId,
      method: "GET",
      pathAndQuery: "/v1/sync/pull?cursor=opaque&limit=100",
      body: new Uint8Array(),
    });
    expect(payload.bodySha256).toBe(
      "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    );
  });

  it("signs the canonical request and emits the documented headers", async () => {
    const sign = vi.fn(async (_canonical: string) => {
      void _canonical;
      return new Uint8Array(64).fill(0xab);
    });
    const headers = await buildProtectedRequestHeaders({
      deviceId,
      method: "POST",
      pathAndQuery: "/v1/sync/push",
      body: pushBody,
      challenge,
      timestampUnixSeconds: 1_893_456_000,
      sign,
    });
    expect(sign).toHaveBeenCalledOnce();
    expect(sign.mock.calls[0][0]).toContain("\nPOST\n/v1/sync/push\n");
    expect(headers["X-MysticOS-Device-Id"]).toBe(deviceId);
    expect(headers["X-MysticOS-Challenge-Id"]).toBe(challenge.challengeId);
    expect(headers["X-MysticOS-Timestamp"]).toBe("1893456000");
    expect(headers["X-MysticOS-Nonce"]).toBe(challenge.nonce);
    expect(headers["X-MysticOS-Signature"]).toMatch(/^[A-Za-z0-9_-]{86}$/);
  });

  it("binds the signature to exact query and body bytes", async () => {
    const sign = vi.fn(async (canonical: string) =>
      new Uint8Array(64).fill(canonical.includes("cursor=one") ? 1 : 2),
    );
    const first = await buildProtectedRequestHeaders({
      deviceId, method: "GET", pathAndQuery: "/v1/sync/pull?cursor=one",
      body: new Uint8Array(), challenge, timestampUnixSeconds: 1_893_456_000, sign,
    });
    const second = await buildProtectedRequestHeaders({
      deviceId, method: "GET", pathAndQuery: "/v1/sync/pull?cursor=two",
      body: new Uint8Array(), challenge, timestampUnixSeconds: 1_893_456_000, sign,
    });
    expect(first["X-MysticOS-Signature"]).not.toBe(second["X-MysticOS-Signature"]);
  });

  it("rejects malformed device IDs and unsupported request targets", async () => {
    await expect(createChallengeRequestPayload({
      deviceId: "not-a-hub-device-id",
      method: "POST", pathAndQuery: "/v1/sync/push", body: pushBody,
    })).rejects.toThrow("Hub-issued device UUIDv4");
    await expect(createChallengeRequestPayload({
      deviceId, method: "POST", pathAndQuery: "/v1/devices/challenge", body: pushBody,
    })).rejects.toThrow("not allowed");
  });

  it("rejects nonempty Pull bodies, expired challenges and malformed signatures", async () => {
    await expect(createChallengeRequestPayload({
      deviceId, method: "GET", pathAndQuery: "/v1/sync/pull",
      body: new Uint8Array([1]),
    })).rejects.toThrow("empty body");
    await expect(buildProtectedRequestHeaders({
      deviceId, method: "GET", pathAndQuery: "/v1/sync/pull", body: new Uint8Array(),
      challenge: { ...challenge, expiresAt: "2020-01-01T00:00:00.000Z" },
      timestampUnixSeconds: 1_893_456_000, sign: async () => new Uint8Array(64),
    })).rejects.toThrow("expired");
    await expect(buildProtectedRequestHeaders({
      deviceId, method: "GET", pathAndQuery: "/v1/sync/pull", body: new Uint8Array(),
      challenge, timestampUnixSeconds: 1_893_456_000, sign: async () => new Uint8Array(63),
    })).rejects.toThrow("64-byte");
  });
});
