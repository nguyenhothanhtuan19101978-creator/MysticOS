import { describe, expect, it, vi } from "vitest";
import {
  createLotteryEvidenceCaptureSystemDnsLookup,
  resolveLotteryEvidenceCaptureDestination,
  type LotteryEvidenceCaptureDnsLookup,
} from "./LotteryEvidenceCaptureDnsResolver.js";

describe("lottery evidence DNS resolver", () => {
  it("cancels both outstanding DNS queries when its AbortSignal is aborted", async () => {
    let reject4: ((reason: Error) => void) | undefined;
    let reject6: ((reason: Error) => void) | undefined;
    const cancel = vi.fn(() => {
      reject4?.(Object.assign(new Error("cancelled"), { code: "ECANCELLED" }));
      reject6?.(Object.assign(new Error("cancelled"), { code: "ECANCELLED" }));
    });
    const lookup = createLotteryEvidenceCaptureSystemDnsLookup(() => ({
      resolve4: () =>
        new Promise<string[]>((_resolve, reject) => {
          reject4 = reject;
        }),
      resolve6: () =>
        new Promise<string[]>((_resolve, reject) => {
          reject6 = reject;
        }),
      cancel,
    }));
    const controller = new AbortController();
    const pending = lookup("issuer.example.vn", controller.signal);

    controller.abort();

    await expect(pending).rejects.toThrow(/resolution was cancelled/i);
    expect(cancel).toHaveBeenCalledOnce();
  });

  it("resolves all records and returns a deterministic pinned public address", async () => {
    const dnsLookup = vi
      .fn<LotteryEvidenceCaptureDnsLookup>()
      .mockResolvedValue([
        { address: "8.8.8.8", family: 4 },
        { address: "2606:4700:4700::1111", family: 6 },
      ]);

    const destination = await resolveLotteryEvidenceCaptureDestination(
      "https://issuer.example.vn/rules.pdf",
      dnsLookup,
    );

    expect(dnsLookup).toHaveBeenCalledOnce();
    expect(dnsLookup.mock.calls[0]?.[0]).toBe("issuer.example.vn");
    expect(destination).toMatchObject({
      hostname: "issuer.example.vn",
      port: 443,
      pinnedAddress: "8.8.8.8",
      family: 4,
      tlsServername: "issuer.example.vn",
    });
    expect(destination.addresses).toEqual([
      { address: "8.8.8.8", family: 4 },
      { address: "2606:4700:4700::1111", family: 6 },
    ]);
    expect(Object.isFrozen(destination)).toBe(true);
    expect(Object.isFrozen(destination.addresses)).toBe(true);
    expect(Object.isFrozen(destination.addresses[0])).toBe(true);
  });

  it("rejects the complete DNS set when one answer is private", async () => {
    const dnsLookup = vi
      .fn<LotteryEvidenceCaptureDnsLookup>()
      .mockResolvedValue([
        { address: "8.8.8.8", family: 4 },
        { address: "10.0.0.8", family: 4 },
      ]);

    await expect(
      resolveLotteryEvidenceCaptureDestination(
        "https://issuer.example.vn/",
        dnsLookup,
      ),
    ).rejects.toThrow(/DNS policy rejected/);
  });

  it("rejects empty DNS answers", async () => {
    const dnsLookup = vi
      .fn<LotteryEvidenceCaptureDnsLookup>()
      .mockResolvedValue([]);

    await expect(
      resolveLotteryEvidenceCaptureDestination(
        "https://issuer.example.vn/",
        dnsLookup,
      ),
    ).rejects.toThrow(/DNS policy rejected/);
  });

  it("rejects malformed addresses and mismatched address families", async () => {
    const malformed: LotteryEvidenceCaptureDnsLookup = async () => [
      { address: "not-an-ip", family: 4 },
    ];
    const mismatched: LotteryEvidenceCaptureDnsLookup = async () => [
      { address: "8.8.8.8", family: 6 },
    ];

    await expect(
      resolveLotteryEvidenceCaptureDestination(
        "https://issuer.example.vn/",
        malformed,
      ),
    ).rejects.toThrow(/DNS policy rejected|metadata is invalid/);
    await expect(
      resolveLotteryEvidenceCaptureDestination(
        "https://issuer.example.vn/",
        mismatched,
      ),
    ).rejects.toThrow(/metadata is invalid/);
  });

  it("does not perform DNS for a public literal IP", async () => {
    const dnsLookup = vi.fn<LotteryEvidenceCaptureDnsLookup>();

    const destination = await resolveLotteryEvidenceCaptureDestination(
      "https://8.8.8.8/status",
      dnsLookup,
    );

    expect(dnsLookup).not.toHaveBeenCalled();
    expect(destination.pinnedAddress).toBe("8.8.8.8");
    expect(destination.tlsServername).toBeUndefined();
  });

  it("rejects unsafe URLs before DNS", async () => {
    const dnsLookup = vi.fn<LotteryEvidenceCaptureDnsLookup>();

    await expect(
      resolveLotteryEvidenceCaptureDestination(
        "http://issuer.example.vn/",
        dnsLookup,
      ),
    ).rejects.toThrow(/destination rejected/i);
    expect(dnsLookup).not.toHaveBeenCalled();
  });

  it("does not expose resolver error details", async () => {
    const dnsLookup: LotteryEvidenceCaptureDnsLookup = async () => {
      throw new Error("private resolver topology");
    };

    await expect(
      resolveLotteryEvidenceCaptureDestination(
        "https://issuer.example.vn/",
        dnsLookup,
      ),
    ).rejects.toThrow("Evidence destination DNS resolution failed");
  });
});
