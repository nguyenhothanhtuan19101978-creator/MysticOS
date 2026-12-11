import { describe, expect, it } from "vitest";
import {
  isPublicLotteryEvidenceCaptureIp,
  validateLotteryEvidenceCaptureHttpsUrl,
  validateLotteryEvidenceCaptureResolvedAddresses,
} from "./LotteryEvidenceCaptureNetworkPolicy.js";

describe("lottery evidence network policy", () => {
  describe("isPublicLotteryEvidenceCaptureIp", () => {
    it.each([
      "8.8.8.8",
      "1.1.1.1",
      "203.1.2.3",
      "2606:4700:4700::1111",
      "2001:4860:4860::8888",
      "2001:200::1",
      "2001:400::1",
      "2620:fe::fe",
    ])("accepts globally routable address %s", (address) => {
      expect(isPublicLotteryEvidenceCaptureIp(address)).toBe(true);
    });

    it.each([
      "0.1.2.3",
      "10.0.0.1",
      "100.64.0.1",
      "127.0.0.1",
      "169.254.1.1",
      "172.16.0.1",
      "172.31.255.254",
      "192.0.0.1",
      "192.0.2.1",
      "192.88.99.1",
      "192.168.1.1",
      "198.18.0.1",
      "198.51.100.1",
      "203.0.113.1",
      "224.0.0.1",
      "240.0.0.1",
      "255.255.255.255",
      "::",
      "::1",
      "::ffff:8.8.8.8",
      "fc00::1",
      "fe80::1",
      "ff02::1",
      "2001:db8::1",
      "2002:c000:0201::1",
      "3fff::1",
      "64:ff9b::808:808",
      "64:ff9b:1::808:808",
      "100::1",
      "100:0:0:1::1",
      "2001:2::1",
      "2001:3::1",
      "2001:4:112::1",
      "2001:10::1",
      "2001:20::1",
      "2001:30::1",
      "2620:4f:8000::1",
      "5f00::1",
      "2001:db8:ffff::1",
      "3fff:0fff:ffff::1",
      "2002:0808:0808::1",
      "not-an-ip",
    ])("rejects non-public, special-use or malformed address %s", (address) => {
      expect(isPublicLotteryEvidenceCaptureIp(address)).toBe(false);
    });
  });

  describe("validateLotteryEvidenceCaptureHttpsUrl", () => {
    it("accepts HTTPS with the standard port or implicit port", () => {
      expect(
        validateLotteryEvidenceCaptureHttpsUrl(
          "https://issuer.example.vn/rules.pdf",
        ),
      ).toEqual({ valid: true });
      expect(
        validateLotteryEvidenceCaptureHttpsUrl(
          "https://issuer.example.vn:443/rules.pdf",
        ),
      ).toEqual({ valid: true });
    });

    it.each([
      "http://issuer.example.vn/rules.pdf",
      "https://user:secret@issuer.example.vn/rules.pdf",
      "https://issuer.example.vn:8443/rules.pdf",
      "https://localhost/rules.pdf",
      "https://api.localhost/rules.pdf",
      "https://printer.local/rules.pdf",
      "https://service.internal/rules.pdf",
      "https://localhost./rules.pdf",
      "https://router.home.arpa/rules.pdf",
      "https://example.test/rules.pdf",
      "https://127.0.0.1/rules.pdf",
      "https://[::1]/rules.pdf",
    ])("rejects unsafe destination URL %s", (url) => {
      expect(validateLotteryEvidenceCaptureHttpsUrl(url).valid).toBe(false);
    });
  });

  describe("validateLotteryEvidenceCaptureResolvedAddresses", () => {
    it("requires at least one DNS answer", () => {
      expect(validateLotteryEvidenceCaptureResolvedAddresses([]).valid).toBe(
        false,
      );
    });

    it("accepts a set containing only public addresses", () => {
      expect(
        validateLotteryEvidenceCaptureResolvedAddresses([
          "8.8.8.8",
          "2606:4700:4700::1111",
        ]),
      ).toEqual({ valid: true });
    });

    it("rejects the entire DNS set if even one answer is private", () => {
      expect(
        validateLotteryEvidenceCaptureResolvedAddresses(["8.8.8.8", "10.0.0.5"])
          .valid,
      ).toBe(false);
    });

    it("rejects malformed DNS answers", () => {
      expect(
        validateLotteryEvidenceCaptureResolvedAddresses([
          "8.8.8.8",
          "not-an-ip",
        ]).valid,
      ).toBe(false);
    });
  });
});
