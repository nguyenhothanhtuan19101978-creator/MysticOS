import { describe, expect, it, vi } from "vitest";
import type { XosombAuthorizedCaptureRequest } from "../../src/features/mystic-number-lab/contracts/XosombAuthorizedCaptureContracts.js";
import { XosombLotteryEvidenceCaptureHttpsTransport } from "./XosombLotteryEvidenceCaptureHttpsTransport.js";
import type { XosombCaptureTransportPolicy } from "../../src/features/mystic-number-lab/contracts/XosombCaptureExecutionContracts.js";
import type { LotteryEvidenceCaptureDnsLookup } from "./LotteryEvidenceCaptureDnsResolver.js";
import type { LotteryEvidenceCaptureHttpsHop } from "./LotteryEvidenceCaptureHttpsTransport.js";

const request = {
  sourceUrl: "https://xosomb.example.vn/results/today",
} as XosombAuthorizedCaptureRequest;

function policy(
  overrides: Partial<XosombCaptureTransportPolicy> = {},
): XosombCaptureTransportPolicy {
  return {
    maxResponseBytes: 1024,
    maxRedirects: 3,
    timeoutMs: 1000,
    allowedOrigin: "https://xosomb.example.vn",
    authorizeRedirect: () => true,
    validateResolvedAddresses: (addresses) => addresses.length > 0,
    ...overrides,
  };
}

describe("XosombLotteryEvidenceCaptureHttpsTransport", () => {
  it("checks initial URL authorization before DNS or socket activity", async () => {
    const dnsLookup = vi.fn<LotteryEvidenceCaptureDnsLookup>();
    const requestHop = vi.fn<LotteryEvidenceCaptureHttpsHop>();
    const transport = new XosombLotteryEvidenceCaptureHttpsTransport({
      dnsLookup,
      requestHop,
    });

    await expect(
      transport.capture(request, policy({ authorizeRedirect: () => false })),
    ).rejects.toThrow(/authorized origin\/path scope/i);
    expect(dnsLookup).not.toHaveBeenCalled();
    expect(requestHop).not.toHaveBeenCalled();
  });

  it("checks redirect authorization before resolving the redirect target", async () => {
    const dnsLookup = vi
      .fn<LotteryEvidenceCaptureDnsLookup>()
      .mockResolvedValue([{ address: "8.8.8.8", family: 4 }]);
    const requestHop: LotteryEvidenceCaptureHttpsHop = vi.fn(async () => ({
      status: 302,
      connectedAddress: "8.8.8.8",
      headers: { location: "/private/path" },
      location: "/private/path",
      body: new Uint8Array(),
    }));
    const transport = new XosombLotteryEvidenceCaptureHttpsTransport({
      dnsLookup,
      requestHop,
    });

    await expect(
      transport.capture(
        request,
        policy({
          authorizeRedirect: (url) =>
            !new URL(url).pathname.startsWith("/private"),
        }),
      ),
    ).rejects.toThrow(/redirect is outside/i);
    expect(dnsLookup).toHaveBeenCalledOnce();
    expect(requestHop).toHaveBeenCalledOnce();
  });

  it("returns a per-hop DNS and pinned-address trace for an authorized capture", async () => {
    const dnsLookup = vi
      .fn<LotteryEvidenceCaptureDnsLookup>()
      .mockResolvedValueOnce([{ address: "8.8.8.8", family: 4 }])
      .mockResolvedValueOnce([{ address: "1.1.1.1", family: 4 }]);
    const requestHop: LotteryEvidenceCaptureHttpsHop = vi.fn(async (url) =>
      url.pathname === "/results/today"
        ? {
            status: 302,
            connectedAddress: "8.8.8.8",
            headers: { location: "/results/final" },
            location: "/results/final",
            body: new Uint8Array(),
          }
        : {
            status: 200,
            connectedAddress: "1.1.1.1",
            headers: { "content-type": "text/html" },
            body: new Uint8Array([1, 2, 3]),
          },
    );
    const transport = new XosombLotteryEvidenceCaptureHttpsTransport({
      dnsLookup,
      requestHop,
    });

    const result = await transport.capture(request, policy());

    expect(result.finalUrl).toBe("https://xosomb.example.vn/results/final");
    expect(result.redirectChain).toEqual([
      "https://xosomb.example.vn/results/final",
    ]);
    expect(result.transportTrace).toEqual([
      {
        url: "https://xosomb.example.vn/results/today",
        resolvedAddresses: ["8.8.8.8"],
        connectedAddress: "8.8.8.8",
      },
      {
        url: "https://xosomb.example.vn/results/final",
        resolvedAddresses: ["1.1.1.1"],
        connectedAddress: "1.1.1.1",
      },
    ]);
    expect(dnsLookup).toHaveBeenCalledTimes(2);
  });

  it("rejects a mixed or unsafe DNS answer set before opening the socket", async () => {
    const dnsLookup: LotteryEvidenceCaptureDnsLookup = async () => [
      { address: "8.8.8.8", family: 4 },
      { address: "10.0.0.1", family: 4 },
    ];
    const requestHop = vi.fn<LotteryEvidenceCaptureHttpsHop>();
    const transport = new XosombLotteryEvidenceCaptureHttpsTransport({
      dnsLookup,
      requestHop,
    });

    await expect(transport.capture(request, policy())).rejects.toThrow(
      /DNS policy rejected/i,
    );
    expect(requestHop).not.toHaveBeenCalled();
  });

  it("cancels an outstanding DNS lookup when the overall deadline expires", async () => {
    let receivedSignal: AbortSignal | undefined;
    let wasAborted = false;
    const dnsLookup: LotteryEvidenceCaptureDnsLookup = (_hostname, signal) => {
      receivedSignal = signal;
      signal?.addEventListener(
        "abort",
        () => {
          wasAborted = true;
        },
        { once: true },
      );
      return new Promise(() => undefined);
    };
    const transport = new XosombLotteryEvidenceCaptureHttpsTransport({
      dnsLookup,
    });

    await expect(
      transport.capture(request, policy({ timeoutMs: 15 })),
    ).rejects.toThrow(/overall deadline/i);
    expect(receivedSignal).toBeDefined();
    expect(receivedSignal?.aborted).toBe(true);
    expect(wasAborted).toBe(true);
  });

  it("rejects a redirect to a different origin before resolving it", async () => {
    const dnsLookup = vi
      .fn<LotteryEvidenceCaptureDnsLookup>()
      .mockResolvedValue([{ address: "8.8.8.8", family: 4 }]);
    const requestHop: LotteryEvidenceCaptureHttpsHop = vi.fn(async () => ({
      status: 302,
      connectedAddress: "8.8.8.8",
      headers: { location: "https://elsewhere.example/path" },
      location: "https://elsewhere.example/path",
      body: new Uint8Array(),
    }));
    const transport = new XosombLotteryEvidenceCaptureHttpsTransport({
      dnsLookup,
      requestHop,
    });

    await expect(transport.capture(request, policy())).rejects.toThrow(
      /authorized origin\/path scope/i,
    );
    expect(dnsLookup).toHaveBeenCalledOnce();
    expect(requestHop).toHaveBeenCalledOnce();
  });
});
