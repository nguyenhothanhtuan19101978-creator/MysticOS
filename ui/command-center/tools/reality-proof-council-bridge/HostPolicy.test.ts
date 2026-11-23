import { describe, expect, it } from "vitest";
import { assertLoopbackBindHost } from "./HostPolicy.js";

describe("Reality Proof Council bridge host policy", () => {
  it.each(["localhost", "LOCALHOST", "127.0.0.1", "127.0.0.2", "127.255.255.254", "::1", "[::1]"])(
    "accepts loopback bind host %s",
    (host) => {
      expect(assertLoopbackBindHost(host)).toBe(host.toLowerCase().replace(/^\[|\]$/g, ""));
    },
  );

  it.each([
    "",
    "0.0.0.0",
    "::",
    "192.168.1.20",
    "10.0.0.5",
    "172.16.0.10",
    "8.8.8.8",
    "example.com",
    "127.0.0.1.example.com",
    "localhost.example.com",
  ])("rejects non-loopback bind host %s", (host) => {
    expect(() => assertLoopbackBindHost(host)).toThrow(/loopback/i);
  });
});
