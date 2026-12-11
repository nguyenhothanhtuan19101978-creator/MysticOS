import { describe, expect, it, vi } from "vitest";
import type { LotteryEvidenceCaptureRequest } from "../../src/features/mystic-number-lab/contracts/LotteryEvidenceCaptureContracts.js";
import {
  LotteryEvidenceCaptureHttpsTransport,
  type LotteryEvidenceCaptureHttpsHop,
} from "./LotteryEvidenceCaptureHttpsTransport.js";
import type { LotteryEvidenceCaptureDnsLookup } from "./LotteryEvidenceCaptureDnsResolver.js";

const request: LotteryEvidenceCaptureRequest = {
  schemaVersion: 1,
  requestId: "request-transport-001",
  sourceId: "source-transport-001",
  publisherId: "publisher-transport-001",
  authority: "official_issuer",
  sourceUrl: "https://issuer-one.example.vn/rules.pdf",
  requestedBy: "operator-001",
  requestedAt: "2026-11-27T00:00:00+07:00",
  purpose: "Synthetic HTTPS transport tests",
  targetType: "issuer",
  targetId: "issuer-001",
  expectedMediaTypes: ["application/pdf"],
};

const policy = {
  maxResponseBytes: 1024,
  maxRedirects: 5 as const,
  timeoutMs: 5_000,
};

describe("LotteryEvidenceCaptureHttpsTransport", () => {
  it("resolves and pins each redirect destination independently", async () => {
    const dnsLookup = vi
      .fn<LotteryEvidenceCaptureDnsLookup>()
      .mockResolvedValueOnce([{ address: "8.8.8.8", family: 4 }])
      .mockResolvedValueOnce([{ address: "1.1.1.1", family: 4 }]);
    const seenPins: string[] = [];
    const requestHop: LotteryEvidenceCaptureHttpsHop = vi.fn(
      async (url, destination) => {
        seenPins.push(destination.pinnedAddress);
        if (url.hostname === "issuer-one.example.vn") {
          return {
            status: 302,
            connectedAddress: "8.8.8.8",
            headers: { location: "https://issuer-two.example.vn/final.pdf" },
            location: "https://issuer-two.example.vn/final.pdf",
            body: new Uint8Array(),
          };
        }
        return {
          status: 200,
          connectedAddress: "1.1.1.1",
          headers: { "content-type": "application/pdf" },
          body: new Uint8Array([1, 2, 3]),
        };
      },
    );
    const transport = new LotteryEvidenceCaptureHttpsTransport({
      dnsLookup,
      requestHop,
    });

    const result = await transport.capture(request, policy);

    expect(dnsLookup).toHaveBeenCalledTimes(2);
    expect(dnsLookup.mock.calls[0]?.[0]).toBe("issuer-one.example.vn");
    expect(dnsLookup.mock.calls[1]?.[0]).toBe("issuer-two.example.vn");
    expect(seenPins).toEqual(["8.8.8.8", "1.1.1.1"]);
    expect(result).toMatchObject({
      status: 200,
      finalUrl: "https://issuer-two.example.vn/final.pdf",
      redirectChain: ["https://issuer-two.example.vn/final.pdf"],
      body: new Uint8Array([1, 2, 3]),
    });
  });

  it("rejects a redirect outside the request hostname allowlist before DNS resolution", async () => {
    const dnsLookup = vi
      .fn<LotteryEvidenceCaptureDnsLookup>()
      .mockResolvedValueOnce([{ address: "8.8.8.8", family: 4 }]);
    const requestHop: LotteryEvidenceCaptureHttpsHop = vi.fn(async () => ({
      status: 302,
      connectedAddress: "8.8.8.8",
      headers: { location: "https://untrusted.example/redirect" },
      location: "https://untrusted.example/redirect",
      body: new Uint8Array(),
    }));
    const transport = new LotteryEvidenceCaptureHttpsTransport({
      dnsLookup,
      requestHop,
    });

    await expect(
      transport.capture(request, {
        ...policy,
        allowedHosts: ["issuer-one.example.vn"],
      }),
    ).rejects.toThrow(/hostname is not in the request allowlist/i);
    expect(dnsLookup).toHaveBeenCalledOnce();
    expect(requestHop).toHaveBeenCalledOnce();
  });

  it("rejects a DNS-rebinding redirect target before opening its socket", async () => {
    const dnsLookup = vi
      .fn<LotteryEvidenceCaptureDnsLookup>()
      .mockResolvedValueOnce([{ address: "8.8.8.8", family: 4 }])
      .mockResolvedValueOnce([{ address: "127.0.0.1", family: 4 }]);
    const requestHop: LotteryEvidenceCaptureHttpsHop = vi.fn(async () => ({
      status: 302,
      connectedAddress: "8.8.8.8",
      headers: { location: "https://issuer-two.example.vn/private" },
      location: "https://issuer-two.example.vn/private",
      body: new Uint8Array(),
    }));
    const transport = new LotteryEvidenceCaptureHttpsTransport({
      dnsLookup,
      requestHop,
    });

    await expect(transport.capture(request, policy)).rejects.toThrow(
      /DNS policy rejected/i,
    );
    expect(dnsLookup).toHaveBeenCalledTimes(2);
    expect(dnsLookup.mock.calls[1]?.[0]).toBe("issuer-two.example.vn");
    // Only the first, public destination reaches the request adapter.
    expect(requestHop).toHaveBeenCalledOnce();
  });

  it("cancels a stalled DNS lookup when the overall deadline expires", async () => {
    let receivedSignal: AbortSignal | undefined;
    const dnsLookup: LotteryEvidenceCaptureDnsLookup = (_hostname, signal) => {
      receivedSignal = signal;
      return new Promise(() => undefined);
    };
    const requestHop: LotteryEvidenceCaptureHttpsHop = vi.fn();
    const transport = new LotteryEvidenceCaptureHttpsTransport({
      dnsLookup,
      requestHop,
    });

    await expect(
      transport.capture(request, { ...policy, timeoutMs: 15 }),
    ).rejects.toThrow(/overall deadline/i);
    expect(receivedSignal?.aborted).toBe(true);
    expect(requestHop).not.toHaveBeenCalled();
  });

  it("rejects invalid limits before performing DNS or opening a request", async () => {
    const dnsLookup = vi.fn<LotteryEvidenceCaptureDnsLookup>();
    const requestHop: LotteryEvidenceCaptureHttpsHop = vi.fn();
    const transport = new LotteryEvidenceCaptureHttpsTransport({
      dnsLookup,
      requestHop,
    });

    await expect(
      transport.capture(request, { ...policy, timeoutMs: 0 }),
    ).rejects.toThrow(/policy limits are invalid/i);
    expect(dnsLookup).not.toHaveBeenCalled();
    expect(requestHop).not.toHaveBeenCalled();
  });

  it("rejects an unsafe redirect before performing DNS for its target", async () => {
    const dnsLookup = vi
      .fn<LotteryEvidenceCaptureDnsLookup>()
      .mockResolvedValue([{ address: "8.8.8.8", family: 4 }]);
    const requestHop: LotteryEvidenceCaptureHttpsHop = vi.fn(async () => ({
      status: 302,
      connectedAddress: "8.8.8.8",
      headers: { location: "http://127.0.0.1/private" },
      location: "http://127.0.0.1/private",
      body: new Uint8Array(),
    }));
    const transport = new LotteryEvidenceCaptureHttpsTransport({
      dnsLookup,
      requestHop,
    });

    await expect(transport.capture(request, policy)).rejects.toThrow(
      /destination rejected/i,
    );
    expect(dnsLookup).toHaveBeenCalledOnce();
    expect(requestHop).toHaveBeenCalledOnce();
  });

  it("rejects redirects beyond the configured hop limit", async () => {
    const dnsLookup: LotteryEvidenceCaptureDnsLookup = async () => [
      { address: "8.8.8.8", family: 4 },
    ];
    const requestHop: LotteryEvidenceCaptureHttpsHop = vi.fn(async (url) => ({
      status: 302,
      connectedAddress: "8.8.8.8",
      headers: {
        location:
          url.hostname === "issuer-one.example.vn"
            ? "https://issuer-two.example.vn/a"
            : "https://issuer-three.example.vn/b",
      },
      location:
        url.hostname === "issuer-one.example.vn"
          ? "https://issuer-two.example.vn/a"
          : "https://issuer-three.example.vn/b",
      body: new Uint8Array(),
    }));
    const transport = new LotteryEvidenceCaptureHttpsTransport({
      dnsLookup,
      requestHop,
    });

    await expect(
      transport.capture(request, { ...policy, maxRedirects: 1 }),
    ).rejects.toThrow(/redirect limit/);
    expect(requestHop).toHaveBeenCalledTimes(2);
  });

  it("rejects redirect responses without a Location header", async () => {
    const dnsLookup: LotteryEvidenceCaptureDnsLookup = async () => [
      { address: "8.8.8.8", family: 4 },
    ];
    const requestHop: LotteryEvidenceCaptureHttpsHop = async () => ({
      status: 301,
      connectedAddress: "8.8.8.8",
      headers: {},
      body: new Uint8Array(),
    });
    const transport = new LotteryEvidenceCaptureHttpsTransport({
      dnsLookup,
      requestHop,
    });

    await expect(transport.capture(request, policy)).rejects.toThrow(
      /missing its Location/,
    );
  });
});
