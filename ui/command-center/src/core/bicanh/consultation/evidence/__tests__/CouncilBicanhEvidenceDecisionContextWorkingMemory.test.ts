import {
  NodeCouncilBicanhEvidenceFileProvider,
} from "../../../evidence/retrieval/NodeCouncilBicanhEvidenceFileProvider";
import {
  describe,
  expect,
  it,
} from "vitest";


import {
  bootCommunication,
} from "../../../../kernel/boot/bootCommunication";


import {
  queryBus,
} from "../../../../communication";


import {
  createTestSecurityContext,
} from "../../../../security/context/__tests__/createTestSecurityContext";


describe(
  "MCK-BI-CANH-CONSULTATION-014.5 â€” Council Evidence Decision Context Working Memory",
  () => {

    it(
      "persists Council Decision Context into controlled Working Memory",
      async () => {

        await bootCommunication(
  new NodeCouncilBicanhEvidenceFileProvider(),
);


        
        const securityContext =
          {
            ...createTestSecurityContext(),
            authorization: {
              capabilities: [
                "EVIDENCE_READ",
                "MEMORY_READ",
              ],
            },
          };

        const result =
          await queryBus.executeAsync<{
            kind:
              "COUNCIL_BICANH_EVIDENCE_DECISION_CONTEXT_WORKING_MEMORY";

            checkpoint:
              string;

            assessment:
              string;

            severity:
              string;

            decisionReady:
              boolean;

            remembered:
              boolean;

            entry: {
              kind:
                "COUNCIL_DECISION_CONTEXT_WORKING_MEMORY";

              requester:
                string;

              checkpoint:
                string;

              question:
                string;

              assessment:
                string;

              severity:
                string;

              decisionReady:
                boolean;

              context: {
                kind:
                  string;

                checkpoint:
                  string;

                assessment:
                  string;

                severity:
                  string;

                decisionReady:
                  boolean;

              };

              rememberedAt:
                string;
            };

            createdAt:
              string;

          }>({

            name:
              "GET_BICANH_EVIDENCE_DECISION_CONTEXT_WORKING_MEMORY",

            payload: {

              requester:
                "COUNCIL",

              checkpoint:
                "MCK-BI-CANH-CONSULTATION-014.5",

              question:
                "Dashboard hiá»‡n táº¡i cÃ³ tráº¡ng thÃ¡i gÃ¬?",
                resource:
  "http://localhost:5173/evidence/MCK-UI-REALITY-REFINEMENT-001-search.txt",

              securityContext,

            },

          });


        expect(
          result,
        )
          .toBeDefined();


        expect(
          result.kind,
        )
          .toBe(
            "COUNCIL_BICANH_EVIDENCE_DECISION_CONTEXT_WORKING_MEMORY",
          );


        expect(
          result.checkpoint,
        )
          .toBe(
            "MCK-BI-CANH-CONSULTATION-014.5",
          );


        expect(
          result.remembered,
        )
          .toBe(
            true,
          );


        expect(
          result.entry,
        )
          .toBeDefined();


        expect(
          result.entry.kind,
        )
          .toBe(
            "COUNCIL_DECISION_CONTEXT_WORKING_MEMORY",
          );


        expect(
          result.entry.requester,
        )
          .toBe(
            "COUNCIL",
          );


        expect(
          result.entry.checkpoint,
        )
          .toBe(
            result.checkpoint,
          );


        expect(
          result.entry.assessment,
        )
          .toBe(
            result.assessment,
          );


        expect(
          result.entry.severity,
        )
          .toBe(
            result.severity,
          );


        expect(
          result.entry.decisionReady,
        )
          .toBe(
            result.decisionReady,
          );


        expect(
          result.entry.context,
        )
          .toBeDefined();


        expect(
          result.entry.context.kind,
        )
          .toBe(
            "COUNCIL_BICANH_EVIDENCE_DECISION_CONTEXT",
          );


        expect(
          result.entry.context.checkpoint,
        )
          .toBe(
            "MCK-BI-CANH-CONSULTATION-014.5",
          );


        expect(
          result.entry.context.assessment,
        )
          .toBe(
            result.assessment,
          );


        expect(
          result.entry.context.severity,
        )
          .toBe(
            result.severity,
          );


        expect(
          result.entry.context.decisionReady,
        )
          .toBe(
            result.assessment === "OBSERVED",
          );


        expect(
          result.entry.rememberedAt,
        )
          .toBeDefined();


        expect(
          result.createdAt,
        )
          .toBeDefined();

const recalled =
  await queryBus.executeAsync<
    Array<{
      kind:
        "COUNCIL_DECISION_CONTEXT_WORKING_MEMORY";

      requester:
        string;

      checkpoint:
        string;

      question:
        string;

      assessment:
        string;

      severity:
        string;

      decisionReady:
        boolean;

      context: {
        kind:
          string;

        checkpoint:
          string;

        assessment:
          string;

        severity:
          string;

        decisionReady:
          boolean;
      };

      rememberedAt:
        string;
    }>
  >({

    name:
      "GET_BICANH_EVIDENCE_DECISION_CONTEXT_WORKING_MEMORY_RECALL",

    payload: {

      checkpoint:
        "MCK-BI-CANH-CONSULTATION-014.5",

      securityContext,

    },
  });


expect(
  recalled,
)
  .toHaveLength(1);


expect(
  recalled[0].kind,
)
  .toBe(
    "COUNCIL_DECISION_CONTEXT_WORKING_MEMORY",
  );


expect(
  recalled[0].requester,
)
  .toBe(
    "COUNCIL",
  );


expect(
  recalled[0].checkpoint,
)
  .toBe(
    result.checkpoint,
  );


expect(
  recalled[0].question,
)
  .toBe(
    "Dashboard hiá»‡n táº¡i cÃ³ tráº¡ng thÃ¡i gÃ¬?",
  );


expect(
  recalled[0].assessment,
)
  .toBe(
    result.assessment,
  );


expect(
  recalled[0].severity,
)
  .toBe(
    result.severity,
  );


expect(
  recalled[0].decisionReady,
)
  .toBe(
    result.decisionReady,
  );


expect(
  recalled[0].context.kind,
)
  .toBe(
    "COUNCIL_BICANH_EVIDENCE_DECISION_CONTEXT",
  );


expect(
  recalled[0].context.checkpoint,
)
  .toBe(
    result.checkpoint,
  );


expect(
  recalled[0].context.assessment,
)
  .toBe(
    result.assessment,
  );


expect(
  recalled[0].context.severity,
)
  .toBe(
    result.severity,
  );


expect(
  recalled[0].context.decisionReady,
)
  .toBe(
    result.decisionReady,
  );


expect(
  recalled[0].rememberedAt,
)
  .toBeDefined();


expect(
  queryBus.listQueries(),
)
  .toContain(
    "GET_BICANH_EVIDENCE_DECISION_CONTEXT_WORKING_MEMORY_RECALL",
  );


console.log(
  "=== COUNCIL EVIDENCE DECISION CONTEXT WORKING MEMORY RECALL ===",
);


console.log(
  JSON.stringify(
    recalled,
    null,
    2,
  ),
);


        expect(
          queryBus.listQueries(),
        )
          .toContain(
            "GET_BICANH_EVIDENCE_DECISION_CONTEXT_WORKING_MEMORY",
          );


        console.log(
          "=== COUNCIL EVIDENCE DECISION CONTEXT WORKING MEMORY ===",
        );


        console.log(
          JSON.stringify(
            result,
            null,
            2,
          ),
        );

      },
    );

  },
);








