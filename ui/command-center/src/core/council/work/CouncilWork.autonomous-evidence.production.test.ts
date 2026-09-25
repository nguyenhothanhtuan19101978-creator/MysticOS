import {
  describe,
  expect,
  it,
} from "vitest";

import {
  queryBus,
} from "../../communication";

import {
  bootCommunication,
} from "../../kernel/boot/bootCommunication";

import {
  createTestSecurityContext,
} from "../../security/context/__tests__/createTestSecurityContext";

import type {
  CouncilWorkResult,
} from "./CouncilWorkContract";
import {
  NodeCouncilBicanhEvidenceFileProvider,
} from "../../bicanh/evidence/retrieval/NodeCouncilBicanhEvidenceFileProvider";

describe(
  "MCK-BI-CANH-AUTONOMOUS-EVIDENCE-WORK-016 � Council autonomous evidence acquisition",
  () => {

    it(
      "Council Work autonomously acquires authoritative B� C?nh evidence when evidence state is not supplied",
      async () => {

        await bootCommunication(
  new NodeCouncilBicanhEvidenceFileProvider(),
);

        document.body.innerHTML = `
  <main>
    <h1>MysticOS</h1>
    <p>Council Autonomous Evidence Work</p>
  </main>
`;

        const securityContext =
          createTestSecurityContext();

        const result =
          await queryBus.executeAsync<CouncilWorkResult>({
            name:
              "GET_BICANH_COUNCIL_WORK",

            payload: {

              requester:
                "COUNCIL",

              workId:
                "MCK-BI-CANH-AUTONOMOUS-EVIDENCE-WORK-016",

              objective:
                "Autonomously acquire authoritative evidence required for Council work.",

              question:
                "What authoritative evidence is currently available for Council Reality assessment?",

              checkpoint:
                "MCK-BI-CANH-AUTONOMOUS-EVIDENCE-WORK-016",
              resource:
                "http://localhost:5173/evidence/MCK-UI-REALITY-REFINEMENT-001-search.txt",

              securityContext,

              maxIterations:
                1,
            },
          });

console.log(
  "=== COUNCIL WORK RESULT ===",
  JSON.stringify(result, null, 2),
);
        expect(
          result.kind,
        )
          .toBe(
            "COUNCIL_WORK",
          );


        expect(
          result.workId,
        )
          .toBe(
            "MCK-BI-CANH-AUTONOMOUS-EVIDENCE-WORK-016",
          );


        expect(
          result.iterations.length,
        )
          .toBe(
            1,
          );


        const response =
          result.finalResponse;


        /*
         * The test intentionally does NOT call
         * GET_EVIDENCE_BUNDLE and does NOT supply
         * evidenceAvailable/evidenceComplete.
         *
         * Autonomous acquisition must therefore be
         * initiated by the Council Work path itself.
         */

        expect(
          response.evidenceAvailable,
        )
          .toBe(
            true,
          );


        expect(
          response.evidenceContent,
        )
          .toBeDefined();


        expect(
  response.fileEvidenceContent,
)
  .toBeTypeOf(
    "string",
  );


expect(
  response.fileEvidenceContent?.length,
)
  .toBeGreaterThan(
    0,
  );


expect(
  response.decisionContext?.evidence,
)
  .toBeDefined();


expect(
  response.decisionContext?.evidence.fileEvidenceContent,
)
  .toBe(
    response.fileEvidenceContent,
  );
        expect(
          response.evidenceSnapshot,
        )
          .toBeDefined();


        expect(
          response.decisionContext,
        )
          .toBeDefined();


        expect(
          response.decisionContext.kind,
        )
          .toBe(
            "COUNCIL_DECISION_CONTEXT",
          );


        expect(
          response.decisionContext.evidence,
        )
          .toBeDefined();


        expect(
  result.iterations,
)
  .toBeDefined();

        expect(
  result.status,
)
  .toBe(
    "COMPLETED",
  );


        /*
         * Evidence acquisition completed inside the
         * first Council Work turn. The remaining nextWork
         * is allowed to be the Reality continuation.
         */

               
      },
    );

  },
);
