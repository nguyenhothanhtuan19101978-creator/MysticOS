import { describe, expect, it } from "vitest";

import { bootCommunication } from "../../kernel/boot/bootCommunication";

import { queryBus } from "../../communication/queryBus";

import { createTestSecurityContext } from "../../security/context/__tests__/createTestSecurityContext";

import type { CouncilDecisionExecutionResult } from "../decision/CouncilDecisionExecution";

import type { CouncilAuthorizedDecisionHandoff } from "./CouncilAuthorizedDecisionHandoffContract";

function createAuthorizedHandoff(
  question = "Explicit Council decision request",
): CouncilAuthorizedDecisionHandoff {
  const now = new Date().toISOString();

  return {
    kind: "COUNCIL_AUTHORIZED_DECISION_HANDOFF",
    decisionRequest: {
      requester: "COUNCIL",
      question,
      reason: "Explicit Council decision request reason",
    },
    decisionContext: {
      kind: "COUNCIL_DECISION_CONTEXT",
      evidence: createEvidenceDecisionContext(),
      realityInspection: null,
      realityInspectionAvailable: false,
      decisionReady: true,
      createdAt: now,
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
    handedOffAt: now,
  } as CouncilAuthorizedDecisionHandoff;
}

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

describe("CONSUME_COUNCIL_DECISION_HANDOFF", () => {
  it("produces an explicit Council decision through production query ingress", async () => {
    await bootCommunication();

    const handoff = createAuthorizedHandoff();

    const result = await queryBus.executeAsync<CouncilDecisionExecutionResult>({
      name: "CONSUME_COUNCIL_DECISION_HANDOFF",
      payload: {
        handoff,
        answer: "EXPLICIT COUNCIL ANSWER",
      },
    });

    expect(result.outcome.status).toBe("DECIDED");

    expect(result.outcome.answer).toBe("EXPLICIT COUNCIL ANSWER");

    expect(result.outcome.requester).toBe(handoff.decisionRequest.requester);

    expect(result.outcome.question).toBe(handoff.decisionRequest.question);

    expect(result.outcome.decisionId).toMatch(/^council-decision-/);

    expect(result.memoryRecord.id).toBe(result.outcome.decisionId);

    expect(result.memoryRecord.memberId).toBe(
      handoff.decisionRequest.requester,
    );

    expect(result.memoryRecord.question).toBe(handoff.decisionRequest.question);

    expect(result.memoryRecord.answer).toBe("EXPLICIT COUNCIL ANSWER");

    expect(result.memoryRecord.status).toBe("ACCEPTED");
  });

  it("projects the produced Council decision into the production Knowledge Decision Context", async () => {
    await bootCommunication();

    const handoff = createAuthorizedHandoff(
      "Knowledge Decision Context projection integration",
    );

    const decision =
      await queryBus.executeAsync<CouncilDecisionExecutionResult>({
        name: "CONSUME_COUNCIL_DECISION_HANDOFF",
        payload: {
          handoff,
          answer: "KNOWLEDGE CONTEXT DECISION ANSWER",
        },
      });

    expect(decision.outcome.status).toBe("DECIDED");

    expect(decision.memoryRecord.id).toBe(decision.outcome.decisionId);

    const securityContext = createTestSecurityContext({
      authorization: {
        capabilities: ["EVIDENCE_READ", "KNOWLEDGE_READ"],
      },
    });

    const contextResult = queryBus.execute<{
      context: {
        found: boolean;
        nodes: readonly {
          id: string;
          kind: string;
          label: string;
        }[];
        relations: readonly {
          from: string;
          to: string;
          kind: string;
        }[];
        decisionReady: false;
        security: {
          allowed: boolean;
          capability: string;
        };
      };
    }>({
      name: "GET_BICANH_KNOWLEDGE_DECISION_CONTEXT",
      payload: {
        requester: "COUNCIL",
        query: decision.outcome.decisionId,
        securityContext,
      },
    });

    expect(contextResult.context.found).toBe(true);

    expect(contextResult.context.nodes).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: `question:${decision.outcome.decisionId}`,
          kind: "question",
          label: handoff.decisionRequest.question,
        }),
        expect.objectContaining({
          id: `decision:${decision.outcome.decisionId}`,
          kind: "decision",
          label: "KNOWLEDGE CONTEXT DECISION ANSWER",
        }),
      ]),
    );

    expect(contextResult.context.relations).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          from: `question:${decision.outcome.decisionId}`,
          to: `decision:${decision.outcome.decisionId}`,
          kind: "ANSWERED_BY",
        }),
      ]),
    );

    expect(contextResult.context.security.allowed).toBe(true);

    expect(contextResult.context.security.capability).toBe("KNOWLEDGE_READ");

    expect(contextResult.context.decisionReady).toBe(false);
  });

  it("does not consume a blocked handoff", async () => {
    await bootCommunication();

    const handoff = {
      ...createAuthorizedHandoff(),
      authorization: {
        state: "BLOCKED",
        authorized: false,
        reason: "Decision authorization blocked",
      },
    } as CouncilAuthorizedDecisionHandoff;

    await expect(
      queryBus.executeAsync({
        name: "CONSUME_COUNCIL_DECISION_HANDOFF",
        payload: {
          handoff,
          answer: "SHOULD NOT BECOME A DECISION",
        },
      }),
    ).rejects.toThrow(
      "Council decision handoff consumer requires authorized handoff",
    );
  });

  it("rejects missing handoff at the production ingress", async () => {
    await bootCommunication();

    await expect(
      queryBus.executeAsync({
        name: "CONSUME_COUNCIL_DECISION_HANDOFF",
        payload: {},
      }),
    ).rejects.toThrow("CouncilDecisionExecution requires handoff");
  });

  it("rejects an authorized handoff without an explicit Council answer", async () => {
    await bootCommunication();

    const handoff = createAuthorizedHandoff();

    await expect(
      queryBus.executeAsync({
        name: "CONSUME_COUNCIL_DECISION_HANDOFF",
        payload: {
          handoff,
          answer: "",
        },
      }),
    ).rejects.toThrow(
      "CouncilDecisionExecution requires explicit Council answer",
    );
  });
});
