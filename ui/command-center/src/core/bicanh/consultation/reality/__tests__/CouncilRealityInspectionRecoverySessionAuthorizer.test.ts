import { describe, expect, it } from "vitest";

import type { SecurityContext } from "../../../../security/context/SecurityContextTypes";
import {
  COUNCIL_REALITY_RECOVERY_REVIEW_CAPABILITY,
} from "../CouncilRealityInspectionRecoveryAudit";
import {
  CouncilRealityInspectionRecoverySessionAuthorizer,
} from "../CouncilRealityInspectionRecoverySessionAuthorizer";

const now = 1_794_142_800_000;
const credential = "opaque-session-credential-0123456789abcdef";

function createContext(overrides: Partial<SecurityContext> = {}): SecurityContext {
  return {
    contextId: "context-1",
    identity: {
      id: "founder-1",
      type: "FOUNDER",
      name: "Founder",
      source: "trusted-authentication",
      verified: true,
      createdAt: now - 60_000,
    },
    authentication: {
      status: "AUTHENTICATED",
      provider: "SECONDARY",
      authenticatedAt: now - 60_000,
    },
    session: {
      sessionId: "session-1",
      status: "ACTIVE",
      createdAt: now - 60_000,
      lastActiveAt: now - 30_000,
    },
    authorization: {
      capabilities: [COUNCIL_REALITY_RECOVERY_REVIEW_CAPABILITY],
    },
    evidence: {
      verificationId: null,
      evidenceIds: [],
    },
    status: "VALID",
    createdAt: now - 60_000,
    updatedAt: now - 30_000,
    ...overrides,
  };
}

function createAuthorizer(context: SecurityContext | null) {
  const resolved: string[] = [];
  const authorizer = new CouncilRealityInspectionRecoverySessionAuthorizer({
    resolver: {
      resolveSession: async (value) => {
        resolved.push(value);
        return context;
      },
    },
    now: () => now,
  });
  return { authorizer, resolved };
}

describe("CouncilRealityInspectionRecoverySessionAuthorizer", () => {
  it("authorizes a verified, active Founder session with the explicit capability", async () => {
    const { authorizer, resolved } = createAuthorizer(createContext());
    expect(await authorizer.hasCapability({
      operatorId: "founder-1",
      sessionCredential: credential,
    }, COUNCIL_REALITY_RECOVERY_REVIEW_CAPABILITY)).toBe(true);
    expect(resolved).toEqual([credential]);
  });

  it("rejects missing sessions and never resolves malformed credentials", async () => {
    const { authorizer, resolved } = createAuthorizer(null);
    expect(await authorizer.hasCapability({
      operatorId: "founder-1",
      sessionCredential: "short",
    }, COUNCIL_REALITY_RECOVERY_REVIEW_CAPABILITY)).toBe(false);
    expect(resolved).toHaveLength(0);
    expect(await authorizer.hasCapability({
      operatorId: "founder-1",
      sessionCredential: credential,
    }, COUNCIL_REALITY_RECOVERY_REVIEW_CAPABILITY)).toBe(false);
  });

  it("rejects identity mismatch, unverified identity, inactive session, and missing capability", async () => {
    const variants: SecurityContext[] = [
      createContext({ identity: { ...createContext().identity!, id: "other" } }),
      createContext({ identity: { ...createContext().identity!, verified: false } }),
      createContext({ session: { ...createContext().session, status: "EXPIRED" } }),
      createContext({ authorization: { capabilities: ["EVIDENCE_READ"] } }),
      createContext({ authentication: { ...createContext().authentication, status: "EXPIRED" } }),
      createContext({ status: "EXPIRED" }),
    ];

    for (const context of variants) {
      const { authorizer } = createAuthorizer(context);
      expect(await authorizer.hasCapability({
        operatorId: "founder-1",
        sessionCredential: credential,
      }, COUNCIL_REALITY_RECOVERY_REVIEW_CAPABILITY)).toBe(false);
    }
  });

  it("rejects stale or future last-activity timestamps", async () => {
    for (const lastActiveAt of [now - 16 * 60 * 1000, now + 1]) {
      const context = createContext({
        session: { ...createContext().session, lastActiveAt },
      });
      const { authorizer } = createAuthorizer(context);
      expect(await authorizer.hasCapability({
        operatorId: "founder-1",
        sessionCredential: credential,
      }, COUNCIL_REALITY_RECOVERY_REVIEW_CAPABILITY)).toBe(false);
    }
  });
});
