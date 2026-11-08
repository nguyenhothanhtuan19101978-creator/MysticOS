import { describe, expect, it } from "vitest";

import type { SecurityContext } from "../../../../security/context/SecurityContextTypes";
import {
  COUNCIL_REALITY_RECOVERY_REVIEW_CAPABILITY,
  CouncilRealityInspectionRecoveryAudit,
  type CouncilRealityRecoveryAuditEvent,
} from "../CouncilRealityInspectionRecoveryAudit";
import {
  CouncilRealityInspectionRecoveryHttpHandler,
} from "../CouncilRealityInspectionRecoveryHttpHandler";
import {
  CouncilRealityInspectionRecoveryServerSessionRegistry,
} from "../CouncilRealityInspectionRecoveryServerSessionRegistry";
import {
  CouncilRealityInspectionRecoverySessionAuthorizer,
} from "../CouncilRealityInspectionRecoverySessionAuthorizer";

const now = 1_794_142_800_000;
const operationId = "a".repeat(64);

function createContext(): SecurityContext {
  return {
    contextId: "http-context",
    identity: {
      id: "founder-http",
      type: "FOUNDER",
      name: "Founder",
      source: "server-auth",
      verified: true,
      createdAt: now - 10_000,
    },
    authentication: {
      status: "AUTHENTICATED",
      provider: "SECONDARY",
      authenticatedAt: now - 10_000,
    },
    session: {
      sessionId: "http-session",
      status: "ACTIVE",
      createdAt: now - 10_000,
      lastActiveAt: now - 1_000,
    },
    authorization: {
      capabilities: [COUNCIL_REALITY_RECOVERY_REVIEW_CAPABILITY],
    },
    evidence: { verificationId: null, evidenceIds: [] },
    status: "VALID",
    createdAt: now - 10_000,
    updatedAt: now - 1_000,
  };
}

function createHarness() {
  const registry = new CouncilRealityInspectionRecoveryServerSessionRegistry({
    now: () => now,
  });
  const credential = registry.issueFromTrustedAuthentication(createContext());
  const events: CouncilRealityRecoveryAuditEvent[] = [];
  const audit = new CouncilRealityInspectionRecoveryAudit(
    new CouncilRealityInspectionRecoverySessionAuthorizer({
      resolver: registry,
      now: () => now,
    }),
    {
      getLatestEventHash: async () => events.at(-1)?.eventHash ?? null,
      append: async (event) => { events.push(event); },
    },
    () => new Date(now),
    () => "http-recovery-event",
  );
  const handler = new CouncilRealityInspectionRecoveryHttpHandler({
    resolver: registry,
    audit,
    expectedOrigin: "https://mysticos.example",
  });
  return { handler, registry, credential, events };
}

async function invoke(
  handler: CouncilRealityInspectionRecoveryHttpHandler,
  options: {
    method?: string;
    origin?: string;
    cookie?: string;
    body?: string;
    fetchSite?: string;
  } = {},
) {
  const body = options.body ?? JSON.stringify({
    operationId,
    decision: "CONFIRM_OUTCOME_UNKNOWN",
    reason: "Operator inspected the durable operation outcome.",
  });
  const request = {
    method: options.method ?? "POST",
    headers: {
      origin: options.origin ?? "https://mysticos.example",
      cookie: options.cookie,
      "sec-fetch-site": options.fetchSite,
      "content-type": "application/json",
    },
    async *[Symbol.asyncIterator]() {
      yield Buffer.from(body);
    },
  };
  const response = {
    statusCode: 200,
    headers: {} as Record<string, string>,
    body: "",
    setHeader(name: string, value: string) { this.headers[name.toLowerCase()] = value; },
    end(value?: string) { this.body = value ?? ""; },
  };
  await handler.handle(request, response);
  return { statusCode: response.statusCode, headers: response.headers, body: JSON.parse(response.body) };
}

describe("CouncilRealityInspectionRecoveryHttpHandler", () => {
  it("derives operator identity from the server session and records only the review", async () => {
    const { handler, credential, events } = createHarness();
    const response = await invoke(handler, {
      cookie: `__Host-mysticos_recovery_session=${credential}`,
    });
    expect(response.statusCode).toBe(201);
    expect(response.body.recorded).toBe(true);
    expect(response.body.event.operatorId).toBe("founder-http");
    expect(response.body.event).not.toHaveProperty("sessionCredential");
    expect(events).toHaveLength(1);
    expect(response.body.note).toContain("does not reset");
    expect(response.headers["cache-control"]).toBe("no-store");
  });

  it("rejects missing, revoked, and cross-origin sessions", async () => {
    const { handler, registry, credential } = createHarness();
    expect((await invoke(handler)).statusCode).toBe(401);
    expect((await invoke(handler, {
      origin: "https://attacker.example",
      cookie: `__Host-mysticos_recovery_session=${credential}`,
    })).statusCode).toBe(403);
    registry.revokeSession(credential);
    expect((await invoke(handler, {
      cookie: `__Host-mysticos_recovery_session=${credential}`,
    })).statusCode).toBe(401);
  });

  it("rejects caller-supplied operator identity and unknown JSON fields", async () => {
    const { handler, credential, events } = createHarness();
    const response = await invoke(handler, {
      cookie: `__Host-mysticos_recovery_session=${credential}`,
      body: JSON.stringify({
        operationId,
        decision: "CONFIRM_OUTCOME_UNKNOWN",
        reason: "Operator inspected the durable operation outcome.",
        operatorId: "attacker",
      }),
    });
    expect(response.statusCode).toBe(400);
    expect(events).toHaveLength(0);
  });

  it("rejects non-POST and cross-site fetch metadata", async () => {
    const { handler, credential } = createHarness();
    const cookie = `__Host-mysticos_recovery_session=${credential}`;
    expect((await invoke(handler, { method: "GET", cookie })).statusCode).toBe(405);
    expect((await invoke(handler, { cookie, fetchSite: "cross-site" })).statusCode).toBe(403);
  });
});
