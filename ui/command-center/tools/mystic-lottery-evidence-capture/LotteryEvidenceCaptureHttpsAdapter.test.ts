import { EventEmitter } from "node:events";
import { beforeEach, describe, expect, it, vi } from "vitest";

const requestMock = vi.hoisted(() => vi.fn());
vi.mock("node:https", async importOriginal => {
  const actual = await importOriginal<typeof import("node:https")>();
  return { ...actual, request: requestMock };
});

import { requestLotteryEvidenceCapturePinnedHttpsHop } from "./LotteryEvidenceCaptureHttpsTransport.js";
import type { LotteryEvidenceCaptureResolvedDestination } from "./LotteryEvidenceCaptureDnsResolver.js";

describe("requestLotteryEvidenceCapturePinnedHttpsHop", () => {
  beforeEach(() => requestMock.mockReset());

  it("pins the socket lookup while preserving the original TLS and HTTP hostname", async () => {
    let requestOptions: Record<string, unknown> | undefined;
    const req = new EventEmitter() as EventEmitter & { end: () => void };
    const response = new EventEmitter() as EventEmitter & {
      statusCode: number;
      headers: Record<string, string>;
      destroy: () => void;
    };
    response.statusCode = 200;
    response.headers = { "content-type": "application/pdf", "content-length": "3" };
    response.destroy = vi.fn();

    requestMock.mockImplementation((options: Record<string, unknown>, callback: (value: typeof response) => void) => {
      requestOptions = options;
      req.end = () => {
        callback(response);
        response.emit("data", Buffer.from([1, 2, 3]));
        response.emit("end");
      };
      return req;
    });

    const destination = {
      hostname: "issuer-one.example.vn",
      port: 443,
      addresses: [{ address: "8.8.8.8", family: 4 }],
      pinnedAddress: "8.8.8.8",
      family: 4,
      tlsServername: "issuer-one.example.vn",
    } satisfies LotteryEvidenceCaptureResolvedDestination;

    const result = await requestLotteryEvidenceCapturePinnedHttpsHop(
      new URL("https://issuer-one.example.vn/rules.pdf?version=1"),
      destination,
      { maxResponseBytes: 1024, maxRedirects: 2, timeoutMs: 1000 },
    );

    expect(requestOptions).toMatchObject({
      protocol: "https:",
      hostname: "issuer-one.example.vn",
      port: 443,
      method: "GET",
      path: "/rules.pdf?version=1",
      agent: false,
      servername: "issuer-one.example.vn",
      headers: {
        host: "issuer-one.example.vn",
        "accept-encoding": "identity",
        connection: "close",
      },
    });
    expect(requestOptions).not.toHaveProperty("rejectUnauthorized", false);
    const lookup = requestOptions?.lookup as (
      hostname: string,
      options: unknown,
      callback: (error: NodeJS.ErrnoException | null, address: string, family: number) => void,
    ) => void;
    const resolved = await new Promise<{ address: string; family: number }>((resolve, reject) => {
      lookup("issuer-one.example.vn", {}, (error, address, family) => {
        if (error) reject(error);
        else resolve({ address, family });
      });
    });
    expect(resolved).toEqual({ address: "8.8.8.8", family: 4 });
    expect(result).toMatchObject({
      status: 200,
      body: new Uint8Array([1, 2, 3]),
    });
  });

  it("aborts oversized streamed responses", async () => {
    const req = new EventEmitter() as EventEmitter & { end: () => void };
    const response = new EventEmitter() as EventEmitter & {
      statusCode: number;
      headers: Record<string, string>;
      destroy: () => void;
    };
    response.statusCode = 200;
    response.headers = {};
    response.destroy = vi.fn();
    requestMock.mockImplementation((_options: unknown, callback: (value: typeof response) => void) => {
      req.end = () => {
        callback(response);
        response.emit("data", Buffer.alloc(5));
      };
      return req;
    });

    const destination = {
      hostname: "issuer-one.example.vn",
      port: 443,
      addresses: [{ address: "8.8.8.8", family: 4 }],
      pinnedAddress: "8.8.8.8",
      family: 4,
      tlsServername: "issuer-one.example.vn",
    } satisfies LotteryEvidenceCaptureResolvedDestination;

    await expect(requestLotteryEvidenceCapturePinnedHttpsHop(
      new URL("https://issuer-one.example.vn/large"),
      destination,
      { maxResponseBytes: 4, maxRedirects: 0, timeoutMs: 1000 },
    )).rejects.toThrow(/streaming byte limit/i);
    expect(response.destroy).toHaveBeenCalledOnce();
  });
});
