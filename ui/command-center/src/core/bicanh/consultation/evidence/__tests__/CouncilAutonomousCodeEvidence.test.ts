import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
} from "vitest";

import {
  startViteE2ERuntime,
  stopViteE2ERuntime,
} from "../../../../../test/e2e/ViteE2ERuntime";

import {
  CouncilEvidenceRequestInvocation,
} from "../CouncilEvidenceRequestInvocation";

import {
  bootCommunication,
} from "../../../../kernel/boot/bootCommunication";

import {
  createCouncilConsultationTestSecurityContext,
} from "../../channel/__tests__/CouncilConsultationSecurityTestContext";


import {
  NodeCouncilBicanhEvidenceFileProvider,
} from "../../../evidence/retrieval/NodeCouncilBicanhEvidenceFileProvider";

import {
  NodeCouncilBicanhCodeEvidenceProvider,
} from "../../../evidence/retrieval/NodeCouncilBicanhCodeEvidenceProvider";

describe(
  "Council autonomous code evidence",
  () => {

    beforeAll(
      async () => {
        await startViteE2ERuntime();
      },
    );

    afterAll(
      async () => {
        await stopViteE2ERuntime();
      },
    );

    it(
      "discovers source evidence from a technical question without founder file input",
      async () => {

       await bootCommunication(
  new NodeCouncilBicanhEvidenceFileProvider(),
);

        const invocation =
          new CouncilEvidenceRequestInvocation(
            new NodeCouncilBicanhCodeEvidenceProvider(),
          );

        const response =
          await invocation.invoke({

            kind:
              "COUNCIL_EVIDENCE_REQUEST",

            requester:
              "COUNCIL",

            objective:
              "Find the implementation",

            question:
              "Find CouncilEvidenceRequestInvocation implementation",

            checkpoint:
              "CODE-DISCOVERY",

            workId:
              "MCK-BI-CANH-COUNCIL-WORK-CODE-DISCOVERY",

            securityContext:
              createCouncilConsultationTestSecurityContext(),

          });

        expect(
          response.bundle,
        ).not.toBeNull();

        expect(
          response.bundle?.codeEvidence?.available,
        ).toBe(true);

        expect(
          response.bundle?.codeEvidence?.results.length,
        ).toBeGreaterThan(0);

        const codeEvidenceResults =
          response.bundle?.codeEvidence?.results ?? [];

        const targetResult =
          codeEvidenceResults.find(
            result =>
              result.path.endsWith(
                "src/core/bicanh/consultation/evidence/CouncilEvidenceRequestInvocation.ts",
              ),
          );

        expect(
          targetResult,
        ).toBeDefined();

        expect(
          targetResult?.content.includes(
            "CouncilAutonomousEvidenceSupply",
          ),
        ).toBe(true);

      },
    );

  },
);