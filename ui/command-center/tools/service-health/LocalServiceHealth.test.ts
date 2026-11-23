import { describe, expect, it, vi } from "vitest";
import type { IncomingMessage, ServerResponse } from "node:http";
import {
  handleLocalServiceHealth,
  LOCAL_SERVICE_LIVE_PATH,
  LOCAL_SERVICE_READY_PATH,
} from "./LocalServiceHealth.js";

function request(path: string, method = "GET", remoteAddress = "127.0.0.1") {
  return {
    url: path,
    method,
    socket: { remoteAddress },
  } as unknown as IncomingMessage;
}

function response() {
  const headers = new Map<string, string>();
  return {
    headers,
    statusCode: 200,
    body: "",
    setHeader(name: string, value: string) { headers.set(name.toLowerCase(), value); },
    end(value = "") { this.body = value; },
  } as unknown as ServerResponse & { headers: Map<string, string>; body: string };
}

describe("local service health contract", () => {
  it.each(["127.0.0.1", "127.0.0.2", "127.255.255.254", "::1", "0:0:0:0:0:0:0:1", "::ffff:127.0.0.1"])(
    "returns liveness to loopback peer %s",
    (peer) => {
      const res = response();
      const handled = handleLocalServiceHealth(request(LOCAL_SERVICE_LIVE_PATH, "GET", peer), res, () => true);
      expect(handled).toBe(true);
      expect(res.statusCode).toBe(200);
      expect(res.body).toBe('{"status":"live"}');
    },
  );

  it.each(["", "0.0.0.0", "::", "192.168.1.10", "10.0.0.2", "8.8.8.8", "::ffff:192.168.1.10"])(
    "does not disclose health to non-loopback peer %s",
    (peer) => {
      const res = response();
      expect(handleLocalServiceHealth(request(LOCAL_SERVICE_READY_PATH, "GET", peer), res, () => true)).toBe(true);
      expect(res.statusCode).toBe(404);
      expect(res.body).toBe("");
    },
  );

  it("returns not handled for unrelated routes", () => {
    const res = response();
    expect(handleLocalServiceHealth(request("/ordinary"), res, () => true)).toBe(false);
  });

  it("returns ready only when the readiness predicate succeeds", () => {
    const ready = vi.fn(() => false);
    const res = response();
    handleLocalServiceHealth(request(LOCAL_SERVICE_READY_PATH), res, ready);
    expect(ready).toHaveBeenCalledOnce();
    expect(res.statusCode).toBe(503);
    expect(res.body).toBe('{"status":"not_ready"}');
    expect(res.headers.get("content-type")).toBe("application/json; charset=utf-8");
    expect(res.headers.get("cache-control")).toBe("no-store");
  });

  it("returns the fixed ready response", () => {
    const res = response();
    handleLocalServiceHealth(request(LOCAL_SERVICE_READY_PATH), res, () => true);
    expect(res.statusCode).toBe(200);
    expect(res.body).toBe('{"status":"ready"}');
  });

  it("does not call readiness for liveness", () => {
    const ready = vi.fn(() => false);
    const res = response();
    handleLocalServiceHealth(request(LOCAL_SERVICE_LIVE_PATH), res, ready);
    expect(ready).not.toHaveBeenCalled();
  });

  it("hides health routes for non-GET methods", () => {
    const res = response();
    handleLocalServiceHealth(request(LOCAL_SERVICE_LIVE_PATH, "POST"), res, () => true);
    expect(res.statusCode).toBe(404);
    expect(res.body).toBe("");
  });

  it("does not match query strings or path variants", () => {
    for (const path of ["/_ops/live?verbose=1", "/_ops/live/", "/_ops/ready#x"]) {
      const res = response();
      expect(handleLocalServiceHealth(request(path), res, () => true)).toBe(false);
    }
  });
});
