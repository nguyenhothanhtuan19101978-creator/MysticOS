import {
  describe,
  expect,
  it,
} from "vitest";

import {
  CouncilDailyWorkInterpretation,
} from "../CouncilDailyWorkInterpretation";

import type {
  CouncilDailyWorkInterpretationRequest,
} from "../CouncilDailyWorkInterpretationContract";

import type {
  CouncilBicanhEvidenceDecisionContext,
} from "../../evidence/CouncilBicanhEvidenceDecisionContextContract";

import type {
  CouncilEvidenceAuthorityEvaluation,
} from "../../evidence/CouncilEvidenceAuthorityEvaluatorContract";


const createContext = (
  overrides:
    Partial<CouncilBicanhEvidenceDecisionContext> = {},
):
  CouncilBicanhEvidenceDecisionContext =>
({
  kind:
    "COUNCIL_BICANH_EVIDENCE_DECISION_CONTEXT",

  checkpoint:
    "MCK-BI-CANH-CONSULTATION-019",

  assessment:
    "OBSERVED",

  severity:
    "INFO",

  decisionReady:
    true,

  evidenceAvailable:
    true,

  fileEvidenceContent:
    "",

  ...overrides,
} as CouncilBicanhEvidenceDecisionContext);


const authoritative =
  (): CouncilEvidenceAuthorityEvaluation =>
({
  state:
    "AUTHORITATIVE",

  authoritative:
    true,

  complete:
    true,

  available:
    true,

  reasons:
    [
      "BICANH_EVIDENCE_AUTHORITATIVE",
    ],
});


const unavailable =
  (): CouncilEvidenceAuthorityEvaluation =>
({
  state:
    "UNAVAILABLE",

  authoritative:
    false,

  complete:
    false,

  available:
    false,

  reasons:
    [
      "BICANH_EVIDENCE_BUNDLE_MISSING",
    ],
});


describe(
  "MCK-BI-CANH-CONSULTATION-019 — Daily Work Authority Integration",
  () => {

    it(
      "blocks interpretation when evidence authority is unavailable",
      () => {

        const interpretation =
          new CouncilDailyWorkInterpretation();

        const request:
          CouncilDailyWorkInterpretationRequest =
        {
          context:
            createContext(),

          reality:
          {
            assessment:
              "OBSERVED",

            severity:
              "INFO",

            decisionReady:
              true,

            evidenceAvailable:
              false,
          },

          authority:
            unavailable(),
        };

        const result =
          interpretation.interpret(
            request,
          );

        expect(
          result.decisions.items,
        )
          .toEqual([]);

        expect(
          result.nextWork,
        )
          .toHaveLength(1);

        expect(
          result.nextWork[0]?.decisionRequired,
        )
          .toBe(false);

      },
    );


    it(
      "allows interpretation gate only when evidence is authoritative",
      () => {

        const interpretation =
          new CouncilDailyWorkInterpretation();

        const request:
          CouncilDailyWorkInterpretationRequest =
        {
          context:
            createContext(),

          reality:
          {
            assessment:
              "OBSERVED",

            severity:
              "INFO",

            decisionReady:
              true,

            evidenceAvailable:
              true,
          },

          authority:
            authoritative(),
        };

        const result =
          interpretation.interpret(
            request,
          );

        expect(
          result.decisions.items,
        )
          .toEqual([]);

        expect(
          result.nextWork,
        )
          .toEqual([]);

      },
    );


    it(
      "never converts authoritative evidence directly into a Council decision",
      () => {

        const interpretation =
          new CouncilDailyWorkInterpretation();

        const request:
          CouncilDailyWorkInterpretationRequest =
        {
          context:
            createContext({
              decisionReady:
                true,
            }),

          reality:
          {
            assessment:
              "OBSERVED",

            severity:
              "INFO",

            decisionReady:
              true,

            evidenceAvailable:
              true,
          },

          authority:
            authoritative(),
        };

        const result =
          interpretation.interpret(
            request,
          );

        expect(
          result.decisions.items,
        )
          .toEqual([]);

      },
    );
    it(
      "blocks interpretation when authority is marked authoritative but incomplete",
      () => {

        const interpretation =
          new CouncilDailyWorkInterpretation();

        const incompleteAuthority:
          CouncilEvidenceAuthorityEvaluation =
        {
          state:
            "AUTHORITATIVE",

          authoritative:
            true,

          complete:
            false,

          available:
            true,

          reasons:
            [
              "BICANH_EVIDENCE_MANIFEST_INCOMPLETE",
            ],
        };

        const request:
          CouncilDailyWorkInterpretationRequest =
        {
          context:
            createContext(),

          reality:
          {
            assessment:
              "OBSERVED",

            severity:
              "INFO",

            decisionReady:
              true,

            evidenceAvailable:
              true,
          },

          authority:
            incompleteAuthority,
        };

        const result =
          interpretation.interpret(
            request,
          );

        expect(
          result.decisions.items,
        )
          .toEqual([]);

        expect(
          result.nextWork,
        )
          .toHaveLength(1);

        expect(
          result.nextWork[0]?.decisionRequired,
        )
          .toBe(false);

        expect(
          result.nextWork[0]?.title,
        )
          .toBe(
            "Verify evidence authority",
          );

      },
    );
  },
);