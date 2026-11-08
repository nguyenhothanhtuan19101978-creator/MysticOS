import { describe, expect, it } from "vitest";
import {
  DEFAULT_FOUNDER_AUTH_PORT,
  FOUNDER_AUTH_BIND_HOST,
  parseFounderAuthAllowedOrigins,
  parseFounderAuthPort,
  parseFounderAuthTrustedProxyAddresses,
} from "./FounderAuthenticationHostPolicy.js";

describe("FounderAuthenticationHostPolicy", () => {
  it("fixes the service bind host to IPv4 loopback", () => {
    expect(FOUNDER_AUTH_BIND_HOST).toBe("127.0.0.1");
  });

  it("accepts exact HTTPS origins and deduplicates them", () => {
    expect(parseFounderAuthAllowedOrigins(
      "https://console.example.test, https://admin.example.test,https://console.example.test",
    )).toEqual(new Set([
      "https://console.example.test",
      "https://admin.example.test",
    ]));
  });

  it.each([
    undefined,
    "",
    "   ",
    "https://console.example.test/path",
    "https://console.example.test?x=1",
    "https://console.example.test#fragment",
    "http://console.example.test",
    "https://user:password@console.example.test",
    "https://console.example.test,",
    "https://console.example.test,,https://admin.example.test",
  ])("rejects invalid origin configuration: %s", (value) => {
    expect(() => parseFounderAuthAllowedOrigins(value)).toThrow();
  });

  it("accepts explicit IPv4 and IPv6 proxy peer addresses", () => {
    expect(parseFounderAuthTrustedProxyAddresses("127.0.0.1, ::1"))
      .toEqual(new Set(["127.0.0.1", "::1"]));
  });

  it.each([
    undefined,
    "",
    " ",
    "localhost",
    "127.0.0.1/32",
    "127.0.0.1,",
    "127.0.0.1,,127.0.0.2",
    "::ffff:127.0.0.1",
  ])("rejects invalid trusted proxy configuration: %s", (value) => {
    expect(() => parseFounderAuthTrustedProxyAddresses(value)).toThrow();
  });

  it("uses the conservative default port", () => {
    expect(parseFounderAuthPort(undefined)).toBe(DEFAULT_FOUNDER_AUTH_PORT);
    expect(parseFounderAuthPort("")).toBe(DEFAULT_FOUNDER_AUTH_PORT);
  });

  it.each([
    ["1", 1],
    ["5176", 5176],
    ["65535", 65535],
  ])("accepts valid TCP port %s", (value, expected) => {
    expect(parseFounderAuthPort(value)).toBe(expected);
  });

  it.each([
    "0",
    "-1",
    "65536",
    "1.5",
    " 5176",
    "5176 ",
    "0x1438",
    "NaN",
    "999999999999999999999999",
  ])("rejects invalid TCP port: %s", (value) => {
    expect(() => parseFounderAuthPort(value)).toThrow();
  });
});
