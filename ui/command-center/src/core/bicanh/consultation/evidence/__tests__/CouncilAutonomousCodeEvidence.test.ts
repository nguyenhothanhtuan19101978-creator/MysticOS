import {
  describe,
  expect,
  it,
} from "vitest";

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
  NodeCouncilBicanhCodeEvidenceProvider,
} from "../../../evidence/retrieval/NodeCouncilBicanhCodeEvidenceProvider";

describe(
  "Council autonomous code evidence",
  () => {

    it(
      "discovers source evidence from a technical question without founder file input",
      async () => {

        await bootCommunication();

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
            workId: "MCK-BI-CANH-COUNCIL-WORK-CODE-DISCOVERY",
            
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

        expect(
          response.bundle?.codeEvidence?.results.some(
            result =>
              result.path.includes(
                "CouncilEvidenceRequestInvocation.ts",
              ),
          ),
        ).toBe(true);

        expect(
          response.bundle?.codeEvidence?.results.some(
            result =>
              result.content.includes(
                "GET_EVIDENCE_BUNDLE",
              ),
          ),
        ).toBe(true);

      },
    );

  },
);
