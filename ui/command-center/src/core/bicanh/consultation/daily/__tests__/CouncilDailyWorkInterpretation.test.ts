import {
  describe,
  expect,
  it,
} from "vitest";

import {
  CouncilDailyWorkInterpretation,
} from "../CouncilDailyWorkInterpretation";

import type {
  CouncilDailyWorkReality,
} from "../CouncilDailyWorkContract";

import type {
  CouncilDailyWorkInterpretationRequest,
} from "../CouncilDailyWorkInterpretationContract";

import type {
  CouncilBicanhEvidenceDecisionContext,
} from "../../evidence/CouncilBicanhEvidenceDecisionContextContract";


describe(
  "MCK-BI-CANH-CONSULTATION-016.2 � Council Daily Work Interpretation",
  () => {

    it(
      "derives grounded next work from incomplete Reality without inventing decisions",
      () => {

        const interpretation =
          new CouncilDailyWorkInterpretation();


        const context:
          CouncilBicanhEvidenceDecisionContext = {

          kind:
            "COUNCIL_BICANH_EVIDENCE_DECISION_CONTEXT",

          requester:
            "COUNCIL",

          workId:
            "MCK-BI-CANH-CONSULTATION-016.2",

          objective:
            "Council s? d?ng B� C?nh trong c�ng vi?c h?ng ng�y.",

          checkpoint:
            "MCK-BI-CANH-CONSULTATION-016.2",

          resource:
            "MCK-BI-CANH-CONSULTATION-016.2",

          assessment:
            "PARTIAL",

          severity:
            "WARNING",

          question:
            "B� C?nh hi?n t?i cung c?p b?ng ch?ng g�?",

          decisionReady:
            false,

          dashboardSnapshot:
            null,

          fileEvidenceContent:
            "COUNCIL_EVIDENCE_SENTINEL_001",
           realityDiagnostics: {
  runtimeRendering: true,
  runtimeOnline: true,
  runtimeHealthErrors: [],
  runtimeHealthWarnings: [],
},
          createdAt:
            new Date().toISOString(),

        };


        const reality:
          CouncilDailyWorkReality = {

          assessment:
            "PARTIAL",

          severity:
            "WARNING",

          decisionReady:
            false,

          evidenceAvailable:
            true,

        };


        const request:
          CouncilDailyWorkInterpretationRequest = {

          context,

          reality,

        };


        const result =
          interpretation.interpret(
            request,
          );


        expect(
          result.changes.items,
        )
          .toEqual(
            [],
          );


        expect(
          result.decisions.items,
        )
          .toEqual(
            [],
          );


        expect(
          result.risks.items,
        )
          .toContain(
            "Authoritative evidence exists, but Reality state is incomplete.",
          );


        expect(
          result.nextWork,
        )
          .toHaveLength(
            1,
          );


        const nextWork =
          result.nextWork[0];


        expect(
          nextWork,
        )
          .toBeDefined();


        expect(
          nextWork?.title,
        )
          .toBe(
            "Inspect incomplete Reality state",
          );


        expect(
          nextWork?.priority,
        )
          .toBe(
            "HIGH",
          );


        expect(
          nextWork?.decisionRequired,
        )
          .toBe(
            false,
          );


        expect(
          nextWork?.evidenceBasis,
        )
          .toEqual(
            expect.arrayContaining([

              "checkpoint:MCK-BI-CANH-CONSULTATION-016.2",

              "assessment:PARTIAL",

              "severity:WARNING",

              "decisionReady:false",

              "evidenceAvailable:true",

            ]),
          );

      },
    );


    it(
      "does not manufacture a decision from OBSERVED Reality",
      () => {

        const interpretation =
          new CouncilDailyWorkInterpretation();


        const context:
          CouncilBicanhEvidenceDecisionContext = {

          kind:
            "COUNCIL_BICANH_EVIDENCE_DECISION_CONTEXT",

          requester:
            "COUNCIL",

          workId:
            "MCK-BI-CANH-CONSULTATION-016.2-OBSERVED",

          objective:
            "Validate observed Reality.",

          checkpoint:
            "MCK-BI-CANH-CONSULTATION-016.2-OBSERVED",

          resource:
            "MCK-BI-CANH-CONSULTATION-016.2-OBSERVED",

          assessment:
            "OBSERVED",

          severity:
            "INFO",

          question:
            "Reality c� quan s�t du?c kh�ng?",

          decisionReady:
            true,

          dashboardSnapshot:
            null,

          fileEvidenceContent:
            "COUNCIL_EVIDENCE_SENTINEL_001",
          realityDiagnostics: {
  runtimeRendering: true,
  runtimeOnline: true,
  runtimeHealthErrors: [],
  runtimeHealthWarnings: [],
},
          createdAt:
            new Date().toISOString(),

        };


        const reality:
          CouncilDailyWorkReality = {

          assessment:
            "OBSERVED",

          severity:
            "INFO",

          decisionReady:
            true,

          evidenceAvailable:
            true,

        };


        const result =
          interpretation.interpret({

            context,

            reality,

          });


        expect(
          result.changes.items,
        )
          .toEqual(
            [],
          );


        expect(
          result.decisions.items,
        )
          .toEqual(
            [],
          );


        expect(
          result.risks.items,
        )
          .toEqual(
            [],
          );


        expect(
          result.nextWork,
        )
          .toEqual(
            [],
          );

      },
    );


    it(
      "requests evidence acquisition when Reality is unavailable",
      () => {

        const interpretation =
          new CouncilDailyWorkInterpretation();


        const context:
          CouncilBicanhEvidenceDecisionContext = {

          kind:
            "COUNCIL_BICANH_EVIDENCE_DECISION_CONTEXT",

          requester:
            "COUNCIL",

          workId:
            "MCK-BI-CANH-CONSULTATION-016.2-UNAVAILABLE",

          objective:
            "Inspect unavailable Reality.",

          checkpoint:
            "MCK-BI-CANH-CONSULTATION-016.2-UNAVAILABLE",

          resource:
            "MCK-BI-CANH-CONSULTATION-016.2-UNAVAILABLE",

          assessment:
            "UNAVAILABLE",

          severity:
            "CRITICAL",

          question:
            "B� C?nh c� b?ng ch?ng kh�ng?",

          decisionReady:
            false,

          dashboardSnapshot:
            null,

          fileEvidenceContent:
            "",
           realityDiagnostics: {
  runtimeRendering: true,
  runtimeOnline: true,
  runtimeHealthErrors: [],
  runtimeHealthWarnings: [],
},
          createdAt:
            new Date().toISOString(),

        };


        const reality:
          CouncilDailyWorkReality = {

          assessment:
            "UNAVAILABLE",

          severity:
            "CRITICAL",

          decisionReady:
            false,

          evidenceAvailable:
            false,

        };


        const result =
          interpretation.interpret({

            context,

            reality,

          });


        expect(
          result.changes.items,
        )
          .toEqual(
            [],
          );


        expect(
          result.decisions.items,
        )
          .toEqual(
            [],
          );


        expect(
          result.risks.items,
        )
          .toContain(
            "Authoritative Reality evidence is unavailable for Daily Work interpretation.",
          );


        expect(
          result.nextWork,
        )
          .toHaveLength(
            1,
          );


        expect(
          result.nextWork[0]?.priority,
        )
          .toBe(
            "CRITICAL",
          );


        expect(
          result.nextWork[0]?.decisionRequired,
        )
          .toBe(
            false,
          );

      },
    );

  },
);
