import {
  NodeCouncilBicanhEvidenceFileProvider,
} from "../../evidence/retrieval/NodeCouncilBicanhEvidenceFileProvider";
import {
  describe,
  expect,
  it,
} from "vitest";

import {
  bootCommunication,
} from "../../../kernel/boot/bootCommunication";

import {
  BicanhConsultationGateway,
} from "../BicanhConsultationGateway";
import {
  createCouncilConsultationTestSecurityContext,
} from "../channel/__tests__/CouncilConsultationSecurityTestContext";

describe(
  "MCK-BI-CANH-CONSULTATION-013.4-LIVE — Council Live Evidence Bundle",
  () => {

    it(
      "Council receives actual file content through live HTTP Evidence Bundle",
      async () => {

        document.body.innerHTML = `
          <main>
            <h1>MysticOS</h1>
            <p>Live Council Evidence Bundle</p>
            <button type="button">
              Consultation
            </button>
          </main>
        `;


        await bootCommunication(
  new NodeCouncilBicanhEvidenceFileProvider(),
);


        const gateway =
          new BicanhConsultationGateway();


        const result =
          await gateway.consult({

            requester:
              "COUNCIL",

            question:
              "Hãy cung cấp bằng chứng live hiện tại.",

            kind:
              "EVIDENCE",

resource:
  "http://localhost:5173/evidence/MCK-UI-REALITY-REFINEMENT-001-search.txt",
            securityContext:

  createCouncilConsultationTestSecurityContext(),
          });


        console.log(
          "\n===== COUNCIL 013.4 LIVE ACTUAL ANSWER =====\n",
          result.answer,
        );


        expect(
          result.source,
        ).toBe(
          "BICANH",
        );


        expect(
          result.references,
        ).toContain(
          "GET_EVIDENCE_BUNDLE",
        );


        expect(
          result.references,
        ).toContain(
          "GET_FILE_EVIDENCE",
        );


        expect(
          result.answer,
        ).toContain(
          "LIVE EVIDENCE BUNDLE",
        );


        expect(
          result.answer,
        ).toContain(
          "Available: true",
        );


        expect(
          result.answer,
        ).toContain(
          "File Evidence: true",
        );


        expect(
          result.answer,
        ).toContain(
          "FILE EVIDENCE CONTENT:",
        );


        expect(
          result.answer,
        ).toContain(
          "COUNCIL_EVIDENCE_SENTINEL_001",
        );

      },
    );

  },
);


