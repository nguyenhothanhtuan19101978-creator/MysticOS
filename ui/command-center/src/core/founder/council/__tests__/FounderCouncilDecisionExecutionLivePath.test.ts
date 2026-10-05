import { describe, expect, it } from "vitest";

import { FounderCouncilRuntime } from "../FounderCouncilRuntime";

import {
  CouncilDecisionMemoryStore,
} from "../../../bicanh/consultation/memory/CouncilDecisionMemoryStore";

import {
  CouncilDecisionExecution,
} from "../../../council/decision/CouncilDecisionExecution";

import {
  CouncilKnowledgeGraphRuntime,
} from "../../../bicanh/consultation/runtime/CouncilKnowledgeGraphRuntime";


describe(
  "Founder Council Decision Execution Live Path",
  () => {

    it(
      "projects executed council decision into founder context",
      () => {

        const memory =
          new CouncilDecisionMemoryStore();


        const graph =
          new CouncilKnowledgeGraphRuntime(
            memory,
          );


        graph.start();


        const execution =
          new CouncilDecisionExecution(
            memory,
            graph,
          );


        const handoff =
          {
           kind:
  "COUNCIL_AUTHORIZED_DECISION_HANDOFF" as const,
           decisionRequest:
  {
    requester:
      "COUNCIL",

    question:
      "Activate MysticOS founder council?",

    reason:
      "Council authorized execution of the founder decision.",
  },

            decisionContext:
  {
    kind:
      "COUNCIL_DECISION_CONTEXT" as const,

      evidence:
      {
        kind:
          "COUNCIL_BICANH_EVIDENCE_DECISION_CONTEXT" as const,

        requester:
          "COUNCIL",

        workId:
          "FOUNDER-COUNCIL-DECISION",

        objective:
          "Authorize founder council decision execution.",

        checkpoint:
          "FOUNDER-COUNCIL-AUTHORIZATION",

        resource:
          "evidence/MCK-BI-CANH-CONSULTATION-RESOURCE-001.txt",

        assessment:
  "OBSERVED" as const,

        severity:
  "INFO" as const,

        question:
          "Activate MysticOS founder council?",

        decisionReady:
          true,

        realityDiagnostics:
          {
            runtimeRendering:
              true,

            runtimeOnline:
              true,

            runtimeHealthErrors:
              [],

            runtimeHealthWarnings:
              [],
          },

        dashboardSnapshot:
          null,

        fileEvidenceContent:
          null,

        createdAt:
          new Date().toISOString(),
      },

    realityInspection:
      null,

    realityInspectionAvailable:
      false,

    decisionReady:
      true,

    createdAt:
      new Date().toISOString(),
  },

            evidenceAuthority:
  {
    state:
      "AUTHORITATIVE" as const,

    authoritative:
      true,

    complete:
      true,

    available:
      true,

    reasons:
      [],

    authorized:
      true,
  },

            authorization:
  {
    state:
      "AUTHORIZED" as const,

    authorized:
      true,

    reason:
      "Council authorization requirements were satisfied.",
  },

            handedOffAt:
              new Date().toISOString(),
          };


        execution.execute({
          handoff,

          answer:
            "Approved",
        });


        const founder =
          new FounderCouncilRuntime(
            memory,
          );


        founder.start();


        const context =
          founder.decisionContext(
            "Activate MysticOS",
          );


        expect(context)
          .toHaveLength(1);


        expect(context[0].decision)
          .toBe("Approved");


        expect(context[0].source)
          .toBe("COUNCIL");

      },
    );

  },
);