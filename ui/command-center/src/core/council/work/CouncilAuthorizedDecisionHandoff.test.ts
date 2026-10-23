import { describe, expect, it } from "vitest";

import {
  CouncilAuthorizedDecisionHandoffService,
} from "./CouncilAuthorizedDecisionHandoff";

import type {
  CouncilDecisionAuthorizationResult,
} from "./CouncilDecisionAuthorizationContract";

import type {
  CouncilDecisionContext,
} from "./CouncilDecisionContextContract";

import type {
  CouncilEvidenceAuthorityEvaluation,
} from "../../bicanh/consultation/evidence/CouncilEvidenceAuthorityEvaluatorContract";

import type {
  CouncilDecisionRequest,
} from "./CouncilDecisionAuthorizationContract";

const decisionRequest:
  CouncilDecisionRequest = {
    requester: "COUNCIL",
    question: "Should the current evidence-backed action proceed?",
    reason: "Explicit Council decision request after evidence evaluation",
  };

const decisionContext =
  {
    kind: "COUNCIL_DECISION_CONTEXT",
    evidence: {
      decisionReady: true,
    },
    realityInspection: null,
    realityInspectionAvailable: false,
    decisionReady: true,
    createdAt: new Date().toISOString(),
  } as CouncilDecisionContext;

const evidenceAuthority:
  CouncilEvidenceAuthorityEvaluation = {
    state: "AUTHORITATIVE",
    authoritative: true,
    complete: true,
    available: true,
    reasons: [],
  };

const authorized:
  CouncilDecisionAuthorizationResult = {
    state: "AUTHORIZED",
    authorized: true,
    reason: "Council decision authorization granted",
  };

const blocked:
  CouncilDecisionAuthorizationResult = {
    state: "BLOCKED",
    authorized: false,
    reason: "Council decision authorization blocked",
  };

describe(
  "MCK-022 — Council Authorized Decision Handoff",
  () => {

    const service =
      new CouncilAuthorizedDecisionHandoffService();

    it(
      "creates a handoff only from explicit authorization",
      () => {
        const result =
          service.handoff({
            decisionRequest,
            decisionContext,
            evidenceAuthority,
            authorization: authorized,
          });

        expect(result.kind)
          .toBe("COUNCIL_AUTHORIZED_DECISION_HANDOFF");

        expect(result.decisionRequest)
          .toEqual(decisionRequest);

        expect(result.decisionContext)
          .toBe(decisionContext);

        expect(result.evidenceAuthority)
          .toBe(evidenceAuthority);

        expect(result.authorization)
          .toBe(authorized);

        expect(result.handedOffAt)
          .toEqual(expect.any(String));
      },
    );

    it(
      "blocks a BLOCKED authorization",
      () => {
        expect(
          () =>
            service.handoff({
              decisionRequest,
              decisionContext,
              evidenceAuthority,
              authorization: blocked,
            }),
        ).toThrow(
          "requires authorized decision authorization",
        );
      },
    );

    it(
      "does not accept authorized=false as a bypass",
      () => {
        const bypass:
          CouncilDecisionAuthorizationResult = {
            state: "AUTHORIZED",
            authorized: false,
            reason: "Caller supplied authorization",
          };

        expect(
          () =>
            service.handoff({
              decisionRequest,
              decisionContext,
              evidenceAuthority,
              authorization: bypass,
            }),
        ).toThrow(
          "requires authorized decision authorization",
        );
      },
    );

    it(
      "requires an explicit decision request",
      () => {
        expect(
          () =>
            service.handoff({
              decisionRequest: undefined as never,
              decisionContext,
              evidenceAuthority,
              authorization: authorized,
            }),
        ).toThrow(
          "requires an explicit decision request",
        );
      },
    );

    it(
      "requires decision context",
      () => {
        expect(
          () =>
            service.handoff({
              decisionRequest,
              decisionContext: undefined as never,
              evidenceAuthority,
              authorization: authorized,
            }),
        ).toThrow(
          "requires a decision context",
        );
      },
    );

    it(
      "does not convert authorization into approval or execution",
      () => {
        const result =
          service.handoff({
            decisionRequest,
            decisionContext,
            evidenceAuthority,
            authorization: authorized,
          });

        expect(result.kind)
          .toBe("COUNCIL_AUTHORIZED_DECISION_HANDOFF");

        expect(
          result.authorization.reason,
        ).toBe(
          "Council decision authorization granted",
        );

        expect(
          "status" in result,
        ).toBe(false);

        expect(
          "command" in result,
        ).toBe(false);

        expect(
          "executionId" in result,
        ).toBe(false);
      },
    );

  },
);
