import { once } from "node:events";
import { createConnection, type AddressInfo } from "node:net";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { DurableRealityProofVerification } from "../../src/core/bicanh/evidence/verification/DurableRealityProofVerificationContract.js";
import {
  createRealityProofCouncilBridgeServer,
  REALITY_PROOF_COUNCIL_BRIDGE_PATH,
  MAX_REALITY_PROOF_COUNCIL_HEADER_BYTES,
} from "./handler.js";

const ALLOWED_ORIGIN = "https://app.example.test";
const FINGERPRINT = "a".repeat(64);
const validVerification: DurableRealityProofVerification = {
  kind: "DURABLE_REALITY_PROOF_VERIFICATION",
  verified: true,
  integrityValid: true,
  proofValid: true,
  targetUrlValid: true,
  fingerprint: FINGERPRINT,
  expectedFingerprint: FINGERPRINT,
  verifiedAt: "2026-10-21T10:00:00.000Z",
  reasons: ["REALITY_PROOF_ATTESTATION_SIGNATURE_VALID"],
};

const servers: ReturnType<typeof createRealityProofCouncilBridgeServer>[] = [];

async function startServer(
  verify: () => Promise<DurableRealityProofVerification | null>,
  allowedOrigins = new Set([ALLOWED_ORIGIN]),
  maxConcurrentRequests = 2,
) {
  const server = createRealityProofCouncilBridgeServer({
    allowedOrigins,
    verify,
    maxConcurrentRequests,
  });
  servers.push(server);
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address() as AddressInfo;
  return "http://127.0.0.1:" + address.port;
}

async function rawPost(
  baseUrl: string,
  headers: string,
  requestTarget = REALITY_PROOF_COUNCIL_BRIDGE_PATH,
  body = "",
): Promise<string> {
  const address = new URL(baseUrl);
  const socket = createConnection({
    host: address.hostname,
    port: Number(address.port),
  });

  try {
    await once(socket, "connect");
    return await new Promise<string>((resolve, reject) => {
      let received = "";
      socket.setTimeout(3000, () =>
        reject(new Error("Raw HTTP response timeout")),
      );
      socket.on("data", (chunk) => {
        received += chunk.toString("latin1");
        if (received.includes("\r\n\r\n")) {
          resolve(received.split("\r\n", 1)[0] ?? "");
        }
      });
      socket.once("error", reject);
      socket.end(
        "POST " +
          requestTarget +
          " HTTP/1.1\r\n" +
          "Host: 127.0.0.1\r\n" +
          headers +
          "Connection: close\r\n\r\n" +
          body,
      );
    });
  } finally {
    socket.destroy();
  }
}

afterEach(async () => {
  await Promise.all(
    servers
      .splice(0)
      .map(
        (server) =>
          new Promise<void>((resolve, reject) =>
            server.close((error) => (error ? reject(error) : resolve())),
          ),
      ),
  );
});

describe("Reality Proof Council server bridge", () => {
  it("rejects duplicate Host hidden beyond the parser header-count limit", async () => {
    const verify = vi.fn(async () => validVerification);
    const baseUrl = await startServer(verify);
    const paddingHeaders = Array.from({ length: 1996 }, () => "A:b\r\n").join(
      "",
    );
    const response = await rawPost(
      baseUrl,
      "Origin: " +
        ALLOWED_ORIGIN +
        "\r\n" +
        "Content-Type: application/json\r\n" +
        "Content-Length: 2\r\n" +
        paddingHeaders +
        "Host: evil.example\r\n",
      undefined,
      "{}",
    );

    expect(response).toMatch(/^HTTP\/1\.1 400/);
    expect(verify).not.toHaveBeenCalled();
  });
  it("rejects request headers larger than the configured 16 KiB limit", async () => {
    const verify = vi.fn(async () => validVerification);
    const baseUrl = await startServer(verify);
    const response = await rawPost(
      baseUrl,
      "X-Padding: " + "a".repeat(16 * 1024) + "\r\n",
    );

    expect(MAX_REALITY_PROOF_COUNCIL_HEADER_BYTES).toBe(16 * 1024);
    expect(response).toMatch(/^HTTP\/1\.1 431/);
    expect(verify).not.toHaveBeenCalled();
  });
  it("returns 408 when a request body exceeds the receive deadline", async () => {
    const verify = vi.fn(async () => validVerification);
    const server = createRealityProofCouncilBridgeServer({
      allowedOrigins: new Set([ALLOWED_ORIGIN]),
      verify,
    });
    server.requestTimeout = 100;
    server.headersTimeout = 50;
    server.connectionsCheckingInterval = 10;
    servers.push(server);
    server.listen(0, "127.0.0.1");
    await once(server, "listening");
    const address = server.address() as AddressInfo;
    const socket = createConnection({
      host: "127.0.0.1",
      port: address.port,
    });

    try {
      await once(socket, "connect");
      const responsePromise = new Promise<string>((resolve, reject) => {
        let received = "";
        socket.setTimeout(3000, () =>
          reject(new Error("408 response timeout")),
        );
        socket.on("data", (chunk) => {
          received += chunk.toString("latin1");
        });
        socket.once("end", () => resolve(received));
        socket.once("error", reject);
      });

      socket.write(
        "POST " +
          REALITY_PROOF_COUNCIL_BRIDGE_PATH +
          " HTTP/1.1\r\n" +
          "Host: 127.0.0.1\r\n" +
          "Origin: " +
          ALLOWED_ORIGIN +
          "\r\n" +
          "Content-Type: application/json\r\n" +
          "Content-Length: 100\r\n" +
          "Connection: close\r\n\r\n{",
      );

      const response = await responsePromise;
      expect(response).toMatch(/^HTTP\/1\.1 408/);
      expect(verify).not.toHaveBeenCalled();
    } finally {
      socket.destroy();
    }
  });
  it("drops TCP connections above the accepted-socket limit", async () => {
    const baseUrl = await startServer(async () => validVerification);
    const server = servers[servers.length - 1]!;
    const address = new URL(baseUrl);
    const sockets = Array.from({ length: 9 }, () =>
      createConnection({
        host: address.hostname,
        port: Number(address.port),
      }),
    );

    try {
      await Promise.all(
        sockets.slice(0, 8).map((socket) => once(socket, "connect")),
      );

      const excessSocket = sockets[8]!;
      const excessClosed = once(excessSocket, "close");
      await once(excessSocket, "connect");
      await excessClosed;

      const connectionCount = await new Promise<number>((resolve, reject) => {
        server.getConnections((error, count) => {
          if (error) reject(error);
          else resolve(count);
        });
      });

      expect(connectionCount).toBe(8);
    } finally {
      sockets.forEach((socket) => socket.destroy());
    }
  });
  it("configures bounded request and header timeouts", () => {
    const server = createRealityProofCouncilBridgeServer({
      allowedOrigins: new Set([ALLOWED_ORIGIN]),
      verify: async () => validVerification,
    });

    expect(server.requestTimeout).toBe(30_000);
    expect(server.headersTimeout).toBe(10_000);
    expect(server.connectionsCheckingInterval).toBe(1_000);
    expect(server.maxHeadersCount).toBe(0);
    expect(server.maxConnections).toBe(8);
  });

  it("returns a verified result only after the injected verifier completes", async () => {
    const verify = vi.fn(async () => validVerification);
    const baseUrl = await startServer(verify);
    const response = await fetch(baseUrl + REALITY_PROOF_COUNCIL_BRIDGE_PATH, {
      method: "POST",
      headers: {
        Origin: ALLOWED_ORIGIN,
        "Content-Type": "application/json",
        "Sec-Fetch-Site": "same-origin",
      },
      body: JSON.stringify({}),
    });

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual(validVerification);
    expect(verify).toHaveBeenCalledWith();
    expect(response.headers.get("cache-control")).toBe("no-store");
  });

  it("rejects an unapproved Origin before invoking the verifier", async () => {
    const verify = vi.fn(async () => validVerification);
    const baseUrl = await startServer(verify);
    const response = await fetch(baseUrl + REALITY_PROOF_COUNCIL_BRIDGE_PATH, {
      method: "POST",
      headers: {
        Origin: "https://attacker.example",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({}),
    });

    expect(response.status).toBe(403);
    expect(verify).not.toHaveBeenCalled();
  });

  it("rejects cross-origin fetch metadata and malformed target-selector payloads", async () => {
    const verify = vi.fn(async () => validVerification);
    const baseUrl = await startServer(verify);

    const crossOrigin = await fetch(
      baseUrl + REALITY_PROOF_COUNCIL_BRIDGE_PATH,
      {
        method: "POST",
        headers: {
          Origin: ALLOWED_ORIGIN,
          "Content-Type": "application/json",
          "Sec-Fetch-Site": "cross-site",
        },
        body: JSON.stringify({ resource: "https://app.example.test/" }),
      },
    );
    expect(crossOrigin.status).toBe(403);

    const malformed = await fetch(baseUrl + REALITY_PROOF_COUNCIL_BRIDGE_PATH, {
      method: "POST",
      headers: {
        Origin: ALLOWED_ORIGIN,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ resource: " " }),
    });
    expect(malformed.status).toBe(400);
    expect(verify).not.toHaveBeenCalled();
  });

  it("rejects duplicate Host headers before verification", async () => {
    const verify = vi.fn(async () => validVerification);
    const baseUrl = await startServer(verify);
    const response = await rawPost(
      baseUrl,
      "Host: evil.example\r\n" +
        "Origin: " +
        ALLOWED_ORIGIN +
        "\r\n" +
        "Content-Type: application/json\r\n" +
        "Content-Length: 0\r\n",
    );

    expect(response.startsWith("HTTP/1.1 400")).toBe(true);
    expect(verify).not.toHaveBeenCalled();
  });

  it.each([
    "http://evil.example" + REALITY_PROOF_COUNCIL_BRIDGE_PATH,
    "http://127.0.0.1" + REALITY_PROOF_COUNCIL_BRIDGE_PATH,
    "//evil.example" + REALITY_PROOF_COUNCIL_BRIDGE_PATH,
  ])("rejects non-origin-form request target %s", async (requestTarget) => {
    const verify = vi.fn(async () => validVerification);
    const baseUrl = await startServer(verify);
    const response = await rawPost(
      baseUrl,
      "Origin: " +
        ALLOWED_ORIGIN +
        "\r\n" +
        "Content-Type: application/json\r\n" +
        "Content-Length: 0\r\n",
      requestTarget,
    );

    expect(response.startsWith("HTTP/1.1 400")).toBe(true);
    expect(verify).not.toHaveBeenCalled();
  });

  it("rejects duplicate Origin headers before verification", async () => {
    const verify = vi.fn(async () => validVerification);
    const baseUrl = await startServer(verify);
    const response = await rawPost(
      baseUrl,
      "Origin: " +
        ALLOWED_ORIGIN +
        "\r\n" +
        "Origin: https://evil.example.test\r\n" +
        "Content-Type: application/json\r\n" +
        "Content-Length: 0\r\n",
    );
    expect(response).toMatch(/^HTTP\/1\.1 403/);
    expect(verify).not.toHaveBeenCalled();
  });

  it.each([
    ["application/json", "text/plain"],
    ["text/plain", "application/json"],
  ])(
    "rejects duplicate Content-Type headers (%s then %s)",
    async (first, second) => {
      const verify = vi.fn(async () => validVerification);
      const baseUrl = await startServer(verify);
      const response = await rawPost(
        baseUrl,
        "Origin: " +
          ALLOWED_ORIGIN +
          "\r\n" +
          "Content-Type: " +
          first +
          "\r\n" +
          "Content-Type: " +
          second +
          "\r\n" +
          "Content-Length: 0\r\n",
      );
      expect(response).toMatch(/^HTTP\/1\.1 415/);
      expect(verify).not.toHaveBeenCalled();
    },
  );

  it("rejects any browser-supplied target selector", async () => {
    const verify = vi.fn(async () => validVerification);
    const baseUrl = await startServer(verify);
    const response = await fetch(baseUrl + REALITY_PROOF_COUNCIL_BRIDGE_PATH, {
      method: "POST",
      headers: {
        Origin: ALLOWED_ORIGIN,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ resource: "https://attacker.example/" }),
    });
    expect(response.status).toBe(400);
    expect(verify).not.toHaveBeenCalled();
  });

  it("does not verify an incomplete request body after client aborts", async () => {
    const verify = vi.fn(async () => validVerification);
    const baseUrl = await startServer(verify);
    const address = new URL(baseUrl);
    const socket = createConnection({
      host: address.hostname,
      port: Number(address.port),
    });

    try {
      await once(socket, "connect");
      socket.write(
        "POST " +
          REALITY_PROOF_COUNCIL_BRIDGE_PATH +
          " HTTP/1.1\r\n" +
          "Host: 127.0.0.1\r\n" +
          "Origin: " +
          ALLOWED_ORIGIN +
          "\r\n" +
          "Content-Type: application/json\r\n" +
          "Content-Length: 100\r\n" +
          "Connection: close\r\n\r\n" +
          "{",
      );

      socket.destroy();
      await once(socket, "close");
      await new Promise((resolve) => setTimeout(resolve, 25));

      expect(verify).not.toHaveBeenCalled();

      const response = await fetch(
        baseUrl + REALITY_PROOF_COUNCIL_BRIDGE_PATH,
        {
          method: "POST",
          headers: {
            Origin: ALLOWED_ORIGIN,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({}),
        },
      );

      expect(response.status).toBe(200);
      await expect(response.json()).resolves.toEqual(validVerification);
      expect(verify).toHaveBeenCalledOnce();
    } finally {
      socket.destroy();
    }
  });
  it("releases concurrency after a client disconnects during verification", async () => {
    let completeVerification!: (
      value: DurableRealityProofVerification | null,
    ) => void;
    const pendingVerification =
      new Promise<DurableRealityProofVerification | null>((resolve) => {
        completeVerification = resolve;
      });

    let signalStarted!: () => void;
    const verificationStarted = new Promise<void>((resolve) => {
      signalStarted = resolve;
    });

    const verify = vi.fn(async () => {
      signalStarted();
      return pendingVerification;
    });
    const baseUrl = await startServer(verify, new Set([ALLOWED_ORIGIN]), 1);
    const address = new URL(baseUrl);
    const socket = createConnection({
      host: address.hostname,
      port: Number(address.port),
    });

    try {
      await once(socket, "connect");
      socket.write(
        "POST " +
          REALITY_PROOF_COUNCIL_BRIDGE_PATH +
          " HTTP/1.1\r\n" +
          "Host: 127.0.0.1\r\n" +
          "Origin: " +
          ALLOWED_ORIGIN +
          "\r\n" +
          "Content-Type: application/json\r\n" +
          "Content-Length: 2\r\n" +
          "Connection: keep-alive\r\n\r\n" +
          "{}",
      );

      await verificationStarted;
      socket.destroy();
      await once(socket, "close");
      completeVerification(validVerification);

      const nextResponse = await fetch(
        baseUrl + REALITY_PROOF_COUNCIL_BRIDGE_PATH,
        {
          method: "POST",
          headers: {
            Origin: ALLOWED_ORIGIN,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({}),
        },
      );

      expect(nextResponse.status).toBe(200);
      await expect(nextResponse.json()).resolves.toEqual(validVerification);
      expect(verify).toHaveBeenCalledTimes(2);
    } finally {
      socket.destroy();
    }
  });

  it("fails closed when no verification result exists", async () => {
    const baseUrl = await startServer(async () => null);
    const response = await fetch(baseUrl + REALITY_PROOF_COUNCIL_BRIDGE_PATH, {
      method: "POST",
      headers: {
        Origin: ALLOWED_ORIGIN,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({}),
    });
    expect(response.status).toBe(503);
  });

  it.each(["application/jsonp", "application/jsonx"])(
    "rejects non-JSON MIME type %s before verification",
    async (contentType) => {
      const verify = vi.fn(async () => validVerification);
      const baseUrl = await startServer(verify);
      const response = await fetch(
        baseUrl + REALITY_PROOF_COUNCIL_BRIDGE_PATH,
        {
          method: "POST",
          headers: { Origin: ALLOWED_ORIGIN, "Content-Type": contentType },
          body: JSON.stringify({}),
        },
      );
      expect(response.status).toBe(415);
      expect(verify).not.toHaveBeenCalled();
    },
  );

  it("accepts application/json with a charset parameter", async () => {
    const verify = vi.fn(async () => validVerification);
    const baseUrl = await startServer(verify);
    const response = await fetch(baseUrl + REALITY_PROOF_COUNCIL_BRIDGE_PATH, {
      method: "POST",
      headers: {
        Origin: ALLOWED_ORIGIN,
        "Content-Type": "application/json; charset=utf-8",
      },
      body: JSON.stringify({}),
    });
    expect(response.status).toBe(200);
    expect(verify).toHaveBeenCalledOnce();
  });

  it("responds 413 before a chunked upload is completed", async () => {
    const verify = vi.fn(async () => validVerification);
    const baseUrl = await startServer(verify);
    const address = new URL(baseUrl);
    const socket = createConnection({
      host: address.hostname,
      port: Number(address.port),
    });

    try {
      await once(socket, "connect");
      const responsePromise = new Promise<string>((resolve, reject) => {
        let received = "";
        socket.setTimeout(4000, () =>
          reject(new Error("HTTP response timeout")),
        );
        socket.on("data", (chunk) => {
          received += chunk.toString("latin1");
          if (received.includes("\r\n\r\n")) resolve(received);
        });
        socket.once("error", reject);
      });

      socket.write(
        "POST " +
          REALITY_PROOF_COUNCIL_BRIDGE_PATH +
          " HTTP/1.1\r\n" +
          "Host: 127.0.0.1\r\n" +
          "Origin: " +
          ALLOWED_ORIGIN +
          "\r\n" +
          "Content-Type: application/json\r\n" +
          "Transfer-Encoding: chunked\r\n" +
          "Connection: close\r\n\r\n",
      );
      socket.write("2328\r\n" + "x".repeat(9000) + "\r\n");

      const response = await responsePromise;
      expect(response.startsWith("HTTP/1.1 413")).toBe(true);
      expect(verify).not.toHaveBeenCalled();
    } finally {
      socket.destroy();
    }
  });

  it("rejects a body larger than the request limit", async () => {
    const verify = vi.fn(async () => validVerification);
    const baseUrl = await startServer(verify);
    const response = await fetch(baseUrl + REALITY_PROOF_COUNCIL_BRIDGE_PATH, {
      method: "POST",
      headers: {
        Origin: ALLOWED_ORIGIN,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ padding: "x".repeat(9 * 1024) }),
    });
    expect(response.status).toBe(413);
    expect(verify).not.toHaveBeenCalled();
  });
});
