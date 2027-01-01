import { describe, expect, it } from "vitest";
import type { SecurityContext } from "../core/security/context/SecurityContextTypes";
import { assertFounderApplicationBootstrapAllowed } from "./FounderApplicationBootstrapGate";

function createFounderContext(): SecurityContext {
  return {
    contextId: "context-1",
    identity: {
      id: "FOUNDER-001",
      type: "FOUNDER",
      name: "Founder",
      source: "test",
      verified: true,
      createdAt: 1_700_000_000_000,
    },
    authentication: {
      status: "AUTHENTICATED",
      provider: "ZALO",
      authenticatedAt: 1_700_000_000_000,
    },
    session: {
      sessionId: "session-1",
      status: "ACTIVE",
      createdAt: 1_700_000_000_000,
      lastActiveAt: 1_700_000_000_000,
    },
    authorization: {
      capabilities: ["EVIDENCE_READ"],
    },
    evidence: {
      verificationId: null,
      evidenceIds: [],
    },
    status: "VALID",
    createdAt: 1_700_000_000_000,
    updatedAt: 1_700_000_000_000,
  };
}

describe("assertFounderApplicationBootstrapAllowed", () => {
  it("accepts an authenticated verified Founder with an active EVIDENCE_READ session", () => {
    expect(() =>
      assertFounderApplicationBootstrapAllowed(createFounderContext()),
    ).not.toThrow();
  });

  it("rejects a missing context", () => {
    expect(() => assertFounderApplicationBootstrapAllowed(null)).toThrow(
      /requires an authenticated, verified Founder context/,
    );
  });

  it("rejects a non-Founder identity", () => {
    const context = createFounderContext();
    context.identity!.type = "COUNCIL";

    expect(() => assertFounderApplicationBootstrapAllowed(context)).toThrow();
  });

  it("rejects an unverified Founder identity", () => {
    const context = createFounderContext();
    context.identity!.verified = false;

    expect(() => assertFounderApplicationBootstrapAllowed(context)).toThrow();
  });

  it("rejects an unauthenticated context", () => {
    const context = createFounderContext();
    context.authentication.status = "UNAUTHENTICATED";

    expect(() => assertFounderApplicationBootstrapAllowed(context)).toThrow();
  });

  it("rejects an inactive or unidentified session", () => {
    const inactive = createFounderContext();
    inactive.session.status = "INACTIVE";
    expect(() => assertFounderApplicationBootstrapAllowed(inactive)).toThrow();

    const unidentified = createFounderContext();
    unidentified.session.sessionId = null;
    expect(() =>
      assertFounderApplicationBootstrapAllowed(unidentified),
    ).toThrow();
  });

  it("rejects a context without EVIDENCE_READ", () => {
    const context = createFounderContext();
    context.authorization.capabilities = [];

    expect(() => assertFounderApplicationBootstrapAllowed(context)).toThrow();
  });

  it("rejects invalid authentication timestamps", () => {
    const context = createFounderContext();
    context.authentication.authenticatedAt = Number.NaN;

    expect(() => assertFounderApplicationBootstrapAllowed(context)).toThrow();
  });
});
