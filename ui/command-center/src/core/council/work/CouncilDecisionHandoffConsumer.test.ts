import { describe, expect, it } from "vitest";

import { CouncilDecisionHandoffConsumer } from "./CouncilDecisionHandoffConsumer";

import type { CouncilAuthorizedDecisionHandoff } from "./CouncilAuthorizedDecisionHandoffContract";

function createEvidenceDecisionContext() {
  const now = new Date().toISOString();

  return {
    kind: "COUNCIL_BICANH_EVIDENCE_DECISION_CONTEXT" as const,

    requester: "COUNCIL",
    workId: "COUNCIL-TEST",
    objective: "Explicit Council decision",
    checkpoint: "LIVE",
    resource: "http://localhost/",

    assessment: "OBSERVED" as const,
    severity: "INFO" as const,

    question: "Explicit Council decision request",
    decisionReady: true,

    realityDiagnostics: {
      runtimeRendering: true,
      runtimeOnline: true,
      runtimeHealthErrors: [] as string[],
      runtimeHealthWarnings: [] as string[],
    },

    dashboardSnapshot: {
      capturedAt: now,

      source: {
        url: "http://localhost/",
        title: "MysticOS",
        route: "/",
      },

      visibleText: "MysticOS test fixture",

      headings: [] as string[],

      elements: [] as {
        kind:
          | "heading"
          | "paragraph"
          | "button"
          | "link"
          | "input"
          | "status"
          | "other";
        text: string;
      }[],

      counts: {
        headings: 0,
        interactive: 0,
        totalElements: 0,
      },
    },

    fileEvidenceContent: "",
    createdAt: now,
  };
}

describe("CouncilDecisionHandoffConsumer", () => {
  const consumer = new CouncilDecisionHandoffConsumer();

  const handoff = {
    kind: "COUNCIL_AUTHORIZED_DECISION_HANDOFF",

    decisionRequest: {
      requester: "COUNCIL",

      question: "Explicit Council decision request",

      reason: "Explicit Council decision request reason",
    },

    decisionContext: {
      kind: "COUNCIL_DECISION_CONTEXT",

      evidence: createEvidenceDecisionContext(),

      realityInspection: null,

      realityInspectionAvailable: false,

      decisionReady: true,

      createdAt: new Date().toISOString(),
    },

    evidenceAuthority: {
      state: "AUTHORITATIVE",

      authoritative: true,

      complete: true,

      available: true,

      reasons: ["BICANH_EVIDENCE_AUTHORITATIVE"],
    },

    authorization: {
      state: "AUTHORIZED",

      authorized: true,

      reason: "Council decision authorization granted",
    },

    handedOffAt: new Date().toISOString(),
  } as CouncilAuthorizedDecisionHandoff;

  it("consumes an authorized handoff without transforming it into execution", () => {
    const result = consumer.consume(handoff);

    expect(result.kind).toBe("COUNCIL_DECISION_HANDOFF_CONSUMPTION");

    expect(result.handoff).toBe(handoff);

    expect(result.handoff.authorization.state).toBe("AUTHORIZED");

    expect(result.handoff.authorization.authorized).toBe(true);

    expect(result).not.toHaveProperty("status");

    expect(result).not.toHaveProperty("command");

    expect(result).not.toHaveProperty("executionId");
  });

  it("rejects a blocked handoff", () => {
    const blocked = {
      ...handoff,

      authorization: {
        state: "BLOCKED",

        authorized: false,

        reason: "Decision authorization blocked",
      },
    } as CouncilAuthorizedDecisionHandoff;

    expect(() => consumer.consume(blocked)).toThrow(
      "Council decision handoff consumer requires authorized handoff",
    );
  });

  it("rejects an unauthorized handoff even when state is AUTHORIZED", () => {
    const inconsistent = {
      ...handoff,

      authorization: {
        state: "AUTHORIZED",

        authorized: false,

        reason: "Inconsistent authorization",
      },
    } as CouncilAuthorizedDecisionHandoff;

    expect(() => consumer.consume(inconsistent)).toThrow(
      "Council decision handoff consumer requires authorized handoff",
    );
  });

  it("rejects a handoff with an invalid kind", () => {
    const invalid = {
      ...handoff,

      kind: "UNTRUSTED_HANDOFF",
    } as unknown as CouncilAuthorizedDecisionHandoff;

    expect(() => consumer.consume(invalid)).toThrow(
      "Council decision handoff consumer requires valid handoff kind",
    );
  });

  it("rejects a missing authorization", () => {
    const invalid = {
      ...handoff,

      authorization: undefined,
    } as unknown as CouncilAuthorizedDecisionHandoff;

    expect(() => consumer.consume(invalid)).toThrow(
      "Council decision handoff consumer requires authorized handoff",
    );
  });

  it("rejects an incomplete decision request", () => {
    const invalid = {
      ...handoff,

      decisionRequest: {
        ...handoff.decisionRequest,

        requester: " ",
      },
    } as CouncilAuthorizedDecisionHandoff;

    expect(() => consumer.consume(invalid)).toThrow(
      "Council decision handoff consumer requires complete decision request",
    );
  });

  it("rejects a decision context that is not ready", () => {
    const invalid = {
      ...handoff,

      decisionContext: {
        ...handoff.decisionContext,

        decisionReady: false,
      },
    } as CouncilAuthorizedDecisionHandoff;

    expect(() => consumer.consume(invalid)).toThrow(
      "Council decision handoff consumer requires ready decision context",
    );
  });

  it("rejects non-authoritative evidence", () => {
    const invalid = {
      ...handoff,

      evidenceAuthority: {
        ...handoff.evidenceAuthority,

        authoritative: false,
      },
    } as CouncilAuthorizedDecisionHandoff;

    expect(() => consumer.consume(invalid)).toThrow(
      "Council decision handoff consumer requires complete authoritative evidence",
    );
  });

  it("rejects incomplete evidence authority", () => {
    const invalid = {
      ...handoff,

      evidenceAuthority: {
        ...handoff.evidenceAuthority,

        complete: false,
      },
    } as CouncilAuthorizedDecisionHandoff;

    expect(() => consumer.consume(invalid)).toThrow(
      "Council decision handoff consumer requires complete authoritative evidence",
    );
  });

  it("rejects an invalid handoff timestamp", () => {
    const invalid = {
      ...handoff,

      handedOffAt: "not-a-timestamp",
    } as CouncilAuthorizedDecisionHandoff;

    expect(() => consumer.consume(invalid)).toThrow(
      "Council decision handoff consumer requires valid handoff timestamp",
    );
  });

  it("does not create execution semantics", () => {
    const result = consumer.consume(handoff);

    expect(result.handoff).not.toHaveProperty("command");

    expect(result.handoff).not.toHaveProperty("executionId");

    expect(result.handoff).not.toHaveProperty("status");
  });
});
