import { randomBytes } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  FOUNDER_GOVERNANCE_SERVICE_MAX_SKEW_MS,
  FOUNDER_GOVERNANCE_SERVICE_PATH,
  signFounderGovernanceServiceRequest,
  verifyFounderGovernanceServiceRequest,
} from "./FounderGovernanceServiceRequest.js";

describe("Founder governance service request contract", () => {
  const method = "POST";
  const path = FOUNDER_GOVERNANCE_SERVICE_PATH;
  const timestamp = 1_800_000_000_000;
  const body = JSON.stringify({ action: "approve", resource: "runtime" });

  function createRequest() {
    const key = randomBytes(32);
    const nonce = randomBytes(32).toString("hex");
    const signature = signFounderGovernanceServiceRequest(
      key,
      method,
      path,
      timestamp,
      nonce,
      body,
    );

    return { key, nonce, signature };
  }

  it("authenticates the exact method, path, timestamp, nonce, and body", () => {
    const { key, nonce, signature } = createRequest();

    expect(
      verifyFounderGovernanceServiceRequest(
        key,
        method,
        path,
        String(timestamp),
        nonce,
        signature,
        body,
        timestamp,
      ),
    ).toBe(true);
  });

  it("rejects changes to every signed request component", () => {
    const { key, nonce, signature } = createRequest();

    expect(
      verifyFounderGovernanceServiceRequest(
        key,
        "GET",
        path,
        String(timestamp),
        nonce,
        signature,
        body,
        timestamp,
      ),
    ).toBe(false);

    expect(
      verifyFounderGovernanceServiceRequest(
        key,
        method,
        `${path}/other`,
        String(timestamp),
        nonce,
        signature,
        body,
        timestamp,
      ),
    ).toBe(false);

    expect(
      verifyFounderGovernanceServiceRequest(
        key,
        method,
        path,
        String(timestamp + 1),
        nonce,
        signature,
        body,
        timestamp,
      ),
    ).toBe(false);

    const changedNonce = randomBytes(32).toString("hex");
    expect(
      verifyFounderGovernanceServiceRequest(
        key,
        method,
        path,
        String(timestamp),
        changedNonce,
        signature,
        body,
        timestamp,
      ),
    ).toBe(false);

    expect(
      verifyFounderGovernanceServiceRequest(
        key,
        method,
        path,
        String(timestamp),
        nonce,
        signature,
        `${body} `,
        timestamp,
      ),
    ).toBe(false);
  });

  it("accepts timestamps at both skew boundaries", () => {
    const { key, nonce, signature } = createRequest();

    expect(
      verifyFounderGovernanceServiceRequest(
        key,
        method,
        path,
        String(timestamp),
        nonce,
        signature,
        body,
        timestamp + FOUNDER_GOVERNANCE_SERVICE_MAX_SKEW_MS,
      ),
    ).toBe(true);

    expect(
      verifyFounderGovernanceServiceRequest(
        key,
        method,
        path,
        String(timestamp),
        nonce,
        signature,
        body,
        timestamp - FOUNDER_GOVERNANCE_SERVICE_MAX_SKEW_MS,
      ),
    ).toBe(true);
  });

  it("rejects expired and excessively future-dated requests", () => {
    const { key, nonce, signature } = createRequest();

    expect(
      verifyFounderGovernanceServiceRequest(
        key,
        method,
        path,
        String(timestamp),
        nonce,
        signature,
        body,
        timestamp + FOUNDER_GOVERNANCE_SERVICE_MAX_SKEW_MS + 1,
      ),
    ).toBe(false);

    expect(
      verifyFounderGovernanceServiceRequest(
        key,
        method,
        path,
        String(timestamp),
        nonce,
        signature,
        body,
        timestamp - FOUNDER_GOVERNANCE_SERVICE_MAX_SKEW_MS - 1,
      ),
    ).toBe(false);
  });

  it("rejects malformed headers and non-canonical signatures", () => {
    const { key, nonce, signature } = createRequest();

    for (const malformedTimestamp of ["", "not-a-time", "01", "-1", "1.5"]) {
      expect(
        verifyFounderGovernanceServiceRequest(
          key,
          method,
          path,
          malformedTimestamp,
          nonce,
          signature,
          body,
          timestamp,
        ),
      ).toBe(false);
    }

    expect(
      verifyFounderGovernanceServiceRequest(
        key,
        method,
        path,
        String(timestamp),
        "ABC",
        signature,
        body,
        timestamp,
      ),
    ).toBe(false);

    expect(
      verifyFounderGovernanceServiceRequest(
        key,
        method,
        path,
        String(timestamp),
        nonce,
        `${signature}=`,
        body,
        timestamp,
      ),
    ).toBe(false);
  });

  it("rejects undersized keys and invalid signing inputs", () => {
    const key = randomBytes(32);
    const nonce = randomBytes(32).toString("hex");

    expect(() =>
      signFounderGovernanceServiceRequest(
        randomBytes(31),
        method,
        path,
        timestamp,
        nonce,
        body,
      ),
    ).toThrow();

    expect(() =>
      signFounderGovernanceServiceRequest(
        key,
        "POST\nGET",
        path,
        timestamp,
        nonce,
        body,
      ),
    ).toThrow();

    expect(() =>
      signFounderGovernanceServiceRequest(
        key,
        method,
        `${path}\n/other`,
        timestamp,
        nonce,
        body,
      ),
    ).toThrow();
  });

  it("rejects a modified signature", () => {
    const { key, nonce, signature } = createRequest();
    const replacement = signature[0] === "A" ? "B" : "A";

    expect(
      verifyFounderGovernanceServiceRequest(
        key,
        method,
        path,
        String(timestamp),
        nonce,
        replacement + signature.slice(1),
        body,
        timestamp,
      ),
    ).toBe(false);
  });
});
