import { describe, expect, it } from "vitest";

import type { SecurityContext } from "../../../../security/context/SecurityContextTypes";
import {
  COUNCIL_REALITY_RECOVERY_REVIEW_CAPABILITY,
} from "../CouncilRealityInspectionRecoveryAudit";
import {
  CouncilRealityInspectionRecoveryServerSessionRegistry,
} from "../CouncilRealityInspectionRecoveryServerSessionRegistry";

const now = 1_794_142_800_000;

function createContext(overrides: Partial<SecurityContext> = {}): SecurityContext {
  return {
    contextId: "server-context-1",
    identity: {
      id: "founder-1",
      type: "FOUNDER",
      name: "Founder",
      source: "server-verified-authentication",
      verified: true,
      createdAt: now - 60_000,
    },
    authentication: {
      status: "AUTHENTICATED",
      provider: "SECONDARY",
      authenticatedAt: now - 60_000,
    },
    session: {
      sessionId: "server-session-1",
      status: "ACTIVE",
      createdAt: now - 60_000,
      lastActiveAt: now - 10_000,
    },
    authorization: {
      capabilities: [COUNCIL_REALITY_RECOVERY_REVIEW_CAPABILITY],
    },
    evidence: { verificationId: null, evidenceIds: [] },
    status: "VALID",
    createdAt: now - 60_000,
    updatedAt: now - 10_000,
    ...overrides,
  };
}

describe("CouncilRealityInspectionRecoveryServerSessionRegistry", () => {
  it("issues an opaque 256-bit credential and resolves a server-owned context", async () => {
    const registry = new CouncilRealityInspectionRecoveryServerSessionRegistry({
      now: () => now,
    });
    const credential = registry.issueFromTrustedAuthentication(createContext());

    expect(credential).toMatch(/^[a-f0-9]{64}$/);
    expect(credential).not.toContain("founder-1");
    expect(registry.activeSessionCount).toBe(1);

    const resolved = await registry.resolveSession(credential);
    expect(resolved?.identity?.id).toBe("founder-1");
    expect(resolved?.authorization.capabilities).toContain(
      COUNCIL_REALITY_RECOVERY_REVIEW_CAPABILITY,
    );
    expect(resolved?.session.lastActiveAt).toBe(now);
  });

  it("builds host-only HttpOnly Secure SameSite=Strict cookies and rejects invalid tokens", () => {
    const registry = new CouncilRealityInspectionRecoveryServerSessionRegistry({
      now: () => now,
      maximumIdleMs: 5 * 60 * 1000,
    });
    const credential = registry.issueFromTrustedAuthentication(createContext());
    const setCookie = registry.createSetCookieHeader(credential);
    expect(setCookie).toContain("__Host-mysticos_recovery_session=");
    expect(setCookie).toContain("Path=/");
    expect(setCookie).toContain("HttpOnly");
    expect(setCookie).toContain("Secure");
    expect(setCookie).toContain("SameSite=Strict");
    expect(setCookie).toContain("Max-Age=300");
    expect(setCookie).not.toContain("Domain=");
    expect(registry.createClearCookieHeader()).toContain("Max-Age=0");
    expect(() => registry.createSetCookieHeader("invalid")).toThrow("invalid");
  });

  it("rejects contexts without explicit recovery capability or trusted active identity", () => {
    const registry = new CouncilRealityInspectionRecoveryServerSessionRegistry({
      now: () => now,
    });
    expect(() => registry.issueFromTrustedAuthentication(createContext({
      authorization: { capabilities: ["EVIDENCE_READ"] },
    }))).toThrow("not eligible");
    expect(() => registry.issueFromTrustedAuthentication(createContext({
      identity: { ...createContext().identity!, verified: false },
    }))).toThrow("not eligible");
    expect(() => registry.issueFromTrustedAuthentication(createContext({
      session: { ...createContext().session, status: "REVOKED" },
    }))).toThrow("not eligible");
  });

  it("does not resolve unknown, malformed, expired, or revoked credentials", async () => {
    let clock = now;
    const registry = new CouncilRealityInspectionRecoveryServerSessionRegistry({
      now: () => clock,
      maximumIdleMs: 60_000,
    });
    expect(await registry.resolveSession("not-a-token")).toBeNull();

    const credential = registry.issueFromTrustedAuthentication(createContext());
    expect(registry.revokeSession(credential)).toBe(true);
    expect(await registry.resolveSession(credential)).toBeNull();

    const expiring = registry.issueFromTrustedAuthentication(createContext());
    clock += 60_001;
    expect(await registry.resolveSession(expiring)).toBeNull();
    expect(registry.activeSessionCount).toBe(0);
  });

  it("does not expose stored mutable context references", async () => {
    const registry = new CouncilRealityInspectionRecoveryServerSessionRegistry({
      now: () => now,
    });
    const credential = registry.issueFromTrustedAuthentication(createContext());
    const resolved = await registry.resolveSession(credential);
    resolved!.authorization.capabilities.length = 0;
    resolved!.identity!.id = "attacker";
    const next = await registry.resolveSession(credential);
    expect(next?.identity?.id).toBe("founder-1");
    expect(next?.authorization.capabilities).toContain(
      COUNCIL_REALITY_RECOVERY_REVIEW_CAPABILITY,
    );
  });
});
