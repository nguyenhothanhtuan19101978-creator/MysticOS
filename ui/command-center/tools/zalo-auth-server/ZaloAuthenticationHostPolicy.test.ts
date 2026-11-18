import { describe, expect, it } from "vitest";
import {
  parseZaloAllowedOrigins,
  parseZaloAppId,
  parseZaloAuthPort,
  parseZaloRedirectUri,
  parseZaloTrustedProxyAddresses,
  parseFounderStepUpIssuerUrl,
  requireZaloAppSecretKey,
  ZALO_AUTH_CALLBACK_PATH,
} from "./ZaloAuthenticationHostPolicy.js";

describe("Zalo auth host policy", () => {
  it("requires an exact HTTPS callback URL", () => {
    expect(parseZaloRedirectUri("https://mysticos.example.com" + ZALO_AUTH_CALLBACK_PATH))
      .toBe("https://mysticos.example.com" + ZALO_AUTH_CALLBACK_PATH);
    expect(() => parseZaloRedirectUri("http://mysticos.example.com" + ZALO_AUTH_CALLBACK_PATH)).toThrow();
    expect(() => parseZaloRedirectUri("https://mysticos.example.com/callback")).toThrow();
    expect(() => parseZaloRedirectUri("https://mysticos.example.com" + ZALO_AUTH_CALLBACK_PATH + "?x=1")).toThrow();
  });

  it("accepts exact HTTPS origins and loopback-only HTTP development origins", () => {
    expect(parseZaloAllowedOrigins("https://mysticos.example.com,http://localhost:5173").size).toBe(2);
    expect(() => parseZaloAllowedOrigins("http://example.com")).toThrow();
    expect(() => parseZaloAllowedOrigins("https://example.com/path")).toThrow();
    expect(() => parseZaloAllowedOrigins("https://example.com,")).toThrow();
  });

  it("accepts only an exact HTTPS or direct loopback Founder step-up endpoint", () => {
    const endpoint = "http://127.0.0.1:5176/__mysticos/founder-auth/zalo-step-up";
    expect(parseFounderStepUpIssuerUrl(endpoint)).toBe(endpoint);
    expect(parseFounderStepUpIssuerUrl(
      "https://auth.example.com/__mysticos/founder-auth/zalo-step-up",
    )).toBe("https://auth.example.com/__mysticos/founder-auth/zalo-step-up");
    expect(() => parseFounderStepUpIssuerUrl(
      "http://localhost:5176/__mysticos/founder-auth/zalo-step-up",
    )).toThrow();
    expect(() => parseFounderStepUpIssuerUrl(
      "http://example.com/__mysticos/founder-auth/zalo-step-up",
    )).toThrow();
    expect(() => parseFounderStepUpIssuerUrl(
      "https://auth.example.com/__mysticos/founder-auth/zalo-step-up?redirect=1",
    )).toThrow();
  });

  it("validates numeric app id, secret, proxy IPs, and port", () => {
    expect(parseZaloAppId("123456")).toBe("123456");
    expect(() => parseZaloAppId("abc")).toThrow();
    expect(requireZaloAppSecretKey("0123456789abcdef")).toBe("0123456789abcdef");
    expect(() => requireZaloAppSecretKey("short")).toThrow();
    expect(() => requireZaloAppSecretKey("x".repeat(1025))).toThrow();
    expect(parseZaloTrustedProxyAddresses("127.0.0.1,::1").size).toBe(2);
    expect(() => parseZaloTrustedProxyAddresses("localhost")).toThrow();
    expect(() => parseZaloTrustedProxyAddresses("127.0.0.1,")).toThrow();
    expect(() => parseZaloTrustedProxyAddresses("::ffff:127.0.0.1")).toThrow();
    expect(parseZaloAuthPort("5180")).toBe(5180);
    expect(() => parseZaloAuthPort("5180.0")).toThrow();
    expect(() => parseZaloAuthPort("65536")).toThrow();
  });
});
