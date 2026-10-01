import {
  describe,
  expect,
  it,
} from "vitest";


import {
  bootCommunication,
} from "../../../../kernel/boot/bootCommunication";

import {
  NodeCouncilBicanhEvidenceFileProvider,
} from "../../../evidence/retrieval/NodeCouncilBicanhEvidenceFileProvider";


import {
  queryBus,
} from "../../../../communication";


import type {
  CouncilBicanhAutonomousEvidenceWorkResponse,
} from "../CouncilBicanhAutonomousEvidenceWorkContract";


import {
  createTestSecurityContext,
} from "../../../../security/context/__tests__/createTestSecurityContext";

describe(
  "MCK-BI-CANH-CONSULTATION-015.4 â€” Council Autonomous Evidence Work",
  () => {

    it(
      "retrieves evidence, establishes decision context, and remembers the result",
      async () => {

        await bootCommunication(
  new NodeCouncilBicanhEvidenceFileProvider(),
);


        const result =
  await queryBus.executeAsync<
    CouncilBicanhAutonomousEvidenceWorkResponse
  >({

    name:
      "GET_BICANH_AUTONOMOUS_EVIDENCE_WORK",

    payload: {

  workId:
    "MCK-BI-CANH-CONSULTATION-015.4-WORK",

  objective:
    "Acquire verified evidence for the current dashboard state.",

  requester:
    "COUNCIL",

  checkpoint:
    "MCK-BI-CANH-CONSULTATION-015.4",

  question:
    "Dashboard hi?n t?i có tr?ng thái gì?",

  securityContext:
    createTestSecurityContext(),

},
  });


expect(result)
  .not
  .toBeNull();


if (result === null) {

  throw new Error(
    "GET_BICANH_AUTONOMOUS_EVIDENCE_WORK returned null",
  );

}


        expect(
          result,
        )
          .toBeDefined();


        expect(
          result.kind,
        )
          .toBe(
            "COUNCIL_BICANH_AUTONOMOUS_EVIDENCE_WORK",
          );


        expect(
          result.checkpoint,
        )
          .toBe(
            "MCK-BI-CANH-CONSULTATION-015.4",
          );


                expect(
          result.decisionContext,
        )
          .toBeDefined();


        expect(
          result.fileEvidenceContent,
        )
          .toBe(
            result.decisionContext.fileEvidenceContent,
          );


        expect(
          result.fileEvidenceContent,
        )
          .toEqual(
            expect.any(String),
          );


        expect(
          result.fileEvidenceContent!.trim().length,
        )
          .toBeGreaterThan(0);


        expect(
          result.decisionContext.kind,
        )
          .toBe(
            "COUNCIL_BICANH_EVIDENCE_DECISION_CONTEXT",
          );
          


        expect(
          result.decisionContext.checkpoint,
        )
          .toBe(
            result.checkpoint,
          );


        expect(
          result.workingMemoryEntry,
        )
          .toBeDefined();


        expect(
          result.workingMemoryEntry.context,
        )
          .toBeDefined();


        expect(
          result.workingMemoryEntry.context.kind,
        )
          .toBe(
            "COUNCIL_BICANH_EVIDENCE_DECISION_CONTEXT",
          );


        expect(
          result.remembered,
        )
          .toBe(
            true,
          );

        expect(
  result.fileEvidenceContent,
)
  .toBeDefined();

expect(
  typeof result.fileEvidenceContent,
)
  .toBe(
    "string",
  );

expect(
  result.fileEvidenceContent!.length,
)
  .toBeGreaterThan(
    0,
  );

expect(
  result.decisionContext.fileEvidenceContent,
)
  .toBe(
    result.fileEvidenceContent,
  );


        expect(
          result.workingMemoryEntry.checkpoint,
        )
          .toBe(
            result.checkpoint,
          );


        expect(
          result.workingMemoryEntry.assessment,
        )
          .toBe(
            result.assessment,
          );


        expect(
          result.workingMemoryEntry.severity,
        )
          .toBe(
            result.severity,
          );


        expect(
          result.workingMemoryEntry.decisionReady,
        )
          .toBe(
            result.decisionReady,
          );


        expect(
  result.evidenceAvailable,
)
  .toBe(
    true,
  );

expect(
  result.decisionReady,
)
  .toBe(
    false,
  );

          expect(
  result.fileEvidenceContent,
)
  .toBe(
    result.decisionContext.fileEvidenceContent,
  );
  if (
  result.evidenceAvailable
) {

  expect(
    result.fileEvidenceContent,
  )
    .not
    .toBeNull();

  expect(
    result.fileEvidenceContent,
  )
    .not
    .toBe("");

}


        const recalled =
          await queryBus.executeAsync<
            Array<{
              kind:
                "COUNCIL_DECISION_CONTEXT_WORKING_MEMORY";

              checkpoint:
                string;

              requester:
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
              };

              rememberedAt:
                string;
            }>
          >({

            name:
              "GET_BICANH_EVIDENCE_DECISION_CONTEXT_WORKING_MEMORY_RECALL",

            payload: {

              checkpoint:
                result.checkpoint,

              securityContext: {
                ...createTestSecurityContext(),
                authorization: {
                  capabilities: [
                    "EVIDENCE_READ",
                    "MEMORY_READ",
                  ],
                },
              },

            },

          });


        expect(
          recalled,
        )
          .toHaveLength(1);


        expect(
          recalled[0].checkpoint,
        )
          .toBe(
            result.checkpoint,
          );


        expect(
          recalled[0].requester,
        )
          .toBe(
            "COUNCIL",
          );


        expect(
          recalled[0].question,
        )
          .toBe(
  "Dashboard hi?n t?i có tr?ng thái gì?",
);


        expect(
          recalled[0].context.kind,
        )
          .toBe(
            "COUNCIL_BICANH_EVIDENCE_DECISION_CONTEXT",
          );


        console.log(
          "=== COUNCIL AUTONOMOUS EVIDENCE WORK ===",
        );

                console.log(
          "=== COUNCIL RECEIVED FILE EVIDENCE CONTENT ===",
        );


        console.log(
          result.fileEvidenceContent,
        );

        console.log(
          JSON.stringify(
            result,
            null,
            2,
          ),
        );


        console.log(
          "=== COUNCIL AUTONOMOUS EVIDENCE WORK RECALL ===",
        );


        console.log(
          JSON.stringify(
            recalled,
            null,
            2,
          ),
        );

      },
    );

  },
);




