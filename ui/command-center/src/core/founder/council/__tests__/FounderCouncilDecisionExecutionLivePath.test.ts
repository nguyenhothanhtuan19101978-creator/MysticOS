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
              "COUNCIL_AUTHORIZED_DECISION_HANDOFF",

            decisionRequest:
{
  requester:
    "FOUNDER-COUNCIL",

  question:
    "Activate MysticOS founder council?",
},

            decisionContext:
              {
                question:
                  "Activate MysticOS founder council?",
              },

            evidenceAuthority:
              {
                authorized:
                  true,
              },

            authorization:
              {
                state:
                  "AUTHORIZED",

                authorized:
                  true,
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