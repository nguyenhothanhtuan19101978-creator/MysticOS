import { EventEmitter } from "node:events";
import type { IncomingMessage } from "node:http";
import {
  createServer,
  request as httpsRequest,
  type RequestOptions,
} from "node:https";
import { describe, expect, it, vi } from "vitest";

import { requestLotteryEvidenceCapturePinnedHttpsHop } from "./LotteryEvidenceCaptureHttpsTransport.js";
import {
  TEST_TLS_CERTIFICATE,
  TEST_TLS_PRIVATE_KEY,
} from "./LotteryEvidenceCaptureTestTlsFixtures.js";
import type { LotteryEvidenceCaptureResolvedDestination } from "./LotteryEvidenceCaptureDnsResolver.js";

describe("requestLotteryEvidenceCapturePinnedHttpsHop", () => {
  it("pins the socket lookup while preserving the original TLS and HTTP hostname", async () => {
    let requestOptions: Record<string, unknown> | undefined;
    const req = new EventEmitter() as EventEmitter & { end: () => void };
    const response = new EventEmitter() as EventEmitter & {
      statusCode: number;
      headers: Record<string, string>;
      destroy: () => void;
      socket: { remoteAddress?: string };
    };
    response.statusCode = 200;
    response.headers = {
      "content-type": "application/pdf",
      "content-length": "3",
    };
    response.destroy = vi.fn();
    response.socket = { remoteAddress: "8.8.8.8" };

    const requestMock = vi.fn(
      (
        options: Record<string, unknown>,
        callback: (value: typeof response) => void,
      ) => {
        requestOptions = options;
        req.end = () => {
          callback(response);
          response.emit("data", Buffer.from([1, 2, 3]));
          response.emit("end");
        };
        return req;
      },
    );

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
      requestMock as never,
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
      callback: (
        error: NodeJS.ErrnoException | null,
        address: string | Array<{ address: string; family: number }>,
        family?: number,
      ) => void,
    ) => void;
    const resolved = await new Promise<{ address: string; family: number }>(
      (resolve, reject) => {
        lookup("issuer-one.example.vn", {}, (error, address, family) => {
          if (error) reject(error);
          else if (typeof address === "string")
            resolve({ address, family: family ?? 0 });
          else reject(new Error("Expected a single pinned lookup result"));
        });
      },
    );
    expect(resolved).toEqual({ address: "8.8.8.8", family: 4 });
    const resolvedAll = await new Promise<
      Array<{ address: string; family: number }>
    >((resolve, reject) => {
      lookup(
        "issuer-one.example.vn",
        { all: true },
        (error, address, family) => {
          if (error) reject(error);
          else if (Array.isArray(address)) resolve(address);
          else if (typeof address === "string")
            resolve([{ address, family: family ?? 0 }]);
          else
            reject(new Error("Expected a multi-address pinned lookup result"));
        },
      );
    });
    expect(resolvedAll).toEqual([{ address: "8.8.8.8", family: 4 }]);
    expect(result).toMatchObject({
      status: 200,
      connectedAddress: "8.8.8.8",
      body: new Uint8Array([1, 2, 3]),
    });
  });

  it("completes a real TLS handshake using the pinned socket and trusted hostname certificate", async () =>
    withLocalTlsServer(async (_port, trustedRequest) => {
      const hostname = "issuer-one.example.vn";
      const result = await requestLotteryEvidenceCapturePinnedHttpsHop(
        new URL(`https://${hostname}/fixture.pdf`),
        localTlsDestination(hostname),
        { maxResponseBytes: 1024, maxRedirects: 0, timeoutMs: 3000 },
        trustedRequest,
      );

      expect(result).toMatchObject({
        status: 200,
        headers: { "content-type": "application/pdf" },
        body: new Uint8Array([7, 8, 9]),
      });
    }));

  it("rejects a trusted certificate whose SAN does not match the requested hostname", async () =>
    withLocalTlsServer(async (_port, trustedRequest) => {
      const hostname = "issuer-two.example.vn";
      await expect(
        requestLotteryEvidenceCapturePinnedHttpsHop(
          new URL(`https://${hostname}/fixture.pdf`),
          localTlsDestination(hostname),
          { maxResponseBytes: 1024, maxRedirects: 0, timeoutMs: 3000 },
          trustedRequest,
        ),
      ).rejects.toThrow(/hostname|altname|certificate/i);
    }));

  it("rejects when the established socket peer differs from the pinned IP", async () => {
    const req = new EventEmitter() as EventEmitter & { end: () => void };
    const response = new EventEmitter() as EventEmitter & {
      statusCode: number;
      headers: Record<string, string>;
      socket: { remoteAddress?: string };
      destroy: () => void;
    };
    response.statusCode = 200;
    response.headers = {};
    response.socket = { remoteAddress: "1.1.1.1" };
    response.destroy = vi.fn();
    const requestMock = vi.fn(
      (_options: unknown, callback: (value: typeof response) => void) => {
        req.end = () => callback(response);
        return req;
      },
    );
    await expect(
      requestLotteryEvidenceCapturePinnedHttpsHop(
        new URL("https://issuer-one.example.vn/peer"),
        {
          hostname: "issuer-one.example.vn",
          port: 443,
          addresses: [{ address: "8.8.8.8", family: 4 }],
          pinnedAddress: "8.8.8.8",
          family: 4,
          tlsServername: "issuer-one.example.vn",
        },
        { maxResponseBytes: 1024, maxRedirects: 0, timeoutMs: 1000 },
        requestMock as never,
      ),
    ).rejects.toThrow(/socket peer does not match/i);
    expect(response.destroy).toHaveBeenCalledOnce();
  });

  it("rejects an oversized declared Content-Length before reading the response body", async () => {
    const req = new EventEmitter() as EventEmitter & { end: () => void };
    const response = new EventEmitter() as EventEmitter & {
      statusCode: number;
      headers: Record<string, string>;
      socket: { remoteAddress?: string };
      destroy: () => void;
    };
    response.statusCode = 200;
    response.headers = { "content-length": "5" };
    response.destroy = vi.fn();
    response.socket = { remoteAddress: "127.0.0.1" };
    const requestMock = vi.fn(
      (_options: unknown, callback: (value: typeof response) => void) => {
        req.end = () => callback(response);
        return req;
      },
    );

    await expect(
      requestLotteryEvidenceCapturePinnedHttpsHop(
        new URL("https://issuer-one.example.vn/declared-large"),
        localTlsDestination("issuer-one.example.vn"),
        { maxResponseBytes: 4, maxRedirects: 0, timeoutMs: 1000 },
        requestMock as never,
      ),
    ).rejects.toThrow(/streaming byte limit/i);
    expect(response.destroy).toHaveBeenCalledOnce();
  });

  it("aborts a stalled HTTPS socket when the request timeout expires", async () =>
    withLocalTlsServer(async (_port, trustedRequest) => {
      let observedRequest: ReturnType<typeof httpsRequest> | undefined;
      const observingRequest = ((
        options: RequestOptions,
        callback: (response: IncomingMessage) => void,
      ) => {
        observedRequest = trustedRequest(options, callback);
        return observedRequest;
      }) as typeof httpsRequest;

      await expect(
        requestLotteryEvidenceCapturePinnedHttpsHop(
          new URL("https://issuer-one.example.vn/stalled"),
          localTlsDestination("issuer-one.example.vn"),
          { maxResponseBytes: 1024, maxRedirects: 0, timeoutMs: 100 },
          observingRequest,
        ),
      ).rejects.toMatchObject({ name: "AbortError", code: "ABORT_ERR" });

      expect(observedRequest?.destroyed).toBe(true);
    }, false));

  it("aborts oversized streamed responses", async () => {
    const req = new EventEmitter() as EventEmitter & { end: () => void };
    const response = new EventEmitter() as EventEmitter & {
      statusCode: number;
      headers: Record<string, string>;
      socket: { remoteAddress?: string };
      destroy: () => void;
    };
    response.statusCode = 200;
    response.headers = {};
    response.destroy = vi.fn();
    response.socket = { remoteAddress: "8.8.8.8" };
    const requestMock = vi.fn(
      (_options: unknown, callback: (value: typeof response) => void) => {
        req.end = () => {
          callback(response);
          response.emit("data", Buffer.alloc(5));
        };
        return req;
      },
    );

    const destination = {
      hostname: "issuer-one.example.vn",
      port: 443,
      addresses: [{ address: "8.8.8.8", family: 4 }],
      pinnedAddress: "8.8.8.8",
      family: 4,
      tlsServername: "issuer-one.example.vn",
    } satisfies LotteryEvidenceCaptureResolvedDestination;

    await expect(
      requestLotteryEvidenceCapturePinnedHttpsHop(
        new URL("https://issuer-one.example.vn/large"),
        destination,
        { maxResponseBytes: 4, maxRedirects: 0, timeoutMs: 1000 },
        requestMock as never,
      ),
    ).rejects.toThrow(/streaming byte limit/i);
    expect(response.destroy).toHaveBeenCalledOnce();
  });
});

async function withLocalTlsServer<T>(
  run: (port: number, trustedRequest: typeof httpsRequest) => Promise<T>,
  respond = true,
): Promise<T> {
  let server: ReturnType<typeof createServer> | undefined;

  try {
    server = createServer(
      {
        key: TEST_TLS_PRIVATE_KEY,
        cert: TEST_TLS_CERTIFICATE,
      },
      (_request, response) => {
        if (!respond) return;
        response.writeHead(200, {
          "content-type": "application/pdf",
          "content-length": "3",
        });
        response.end(Buffer.from([7, 8, 9]));
      },
    );

    const port = await new Promise<number>((resolve, reject) => {
      server?.once("error", reject);
      server?.listen(0, "127.0.0.1", () => {
        const address = server?.address();
        if (address && typeof address !== "string") resolve(address.port);
        else reject(new Error("Local TLS fixture did not bind to a TCP port"));
      });
    });

    const trustedRequest = ((
      options: RequestOptions,
      callback: (response: IncomingMessage) => void,
    ) =>
      httpsRequest(
        {
          ...options,
          // Trust only the static test CA; normal production requests use Node defaults.
          ca: TEST_TLS_CERTIFICATE,
          // Redirect only the test socket to the ephemeral loopback listener.
          port,
        },
        callback,
      )) as typeof httpsRequest;

    return await run(port, trustedRequest);
  } finally {
    if (server?.listening) {
      await new Promise<void>((resolve) => server?.close(() => resolve()));
    }
  }
}

function localTlsDestination(
  hostname: string,
): LotteryEvidenceCaptureResolvedDestination {
  return {
    hostname,
    port: 443,
    addresses: [{ address: "127.0.0.1", family: 4 }],
    pinnedAddress: "127.0.0.1",
    family: 4,
    tlsServername: hostname,
  };
}
