import {
  describe,
  expect,
  it,
} from "vitest";


import {
  bootCommunication,
} from "../../../kernel/boot/bootCommunication";

import type {
  CouncilBicanhEvidenceFileProvider,
} from "../../evidence/retrieval/CouncilBicanhEvidenceFileProvider";


import {
  BicanhConsultationGateway,
} from "../BicanhConsultationGateway";
import {
  createCouncilConsultationTestSecurityContext,
} from "../channel/__tests__/CouncilConsultationSecurityTestContext";

describe(
  "MCK-BI-CANH-CONSULTATION-013.4 — Council Evidence Bundle Consultation",
  () => {

    it(
      "Council receives live Evidence Bundle through Bí Cảnh",
      async () => {

        document.body.innerHTML = `
          <main>
            <h1>MysticOS</h1>
            <p>Council Evidence Bundle</p>
            <button type="button">
              Consultation
            </button>
          </main>
        `;
        const evidenceFileProvider:
  CouncilBicanhEvidenceFileProvider = {

  async capture(resource: string) {

    return {

      available:
        true,

      resource,

      content:
        "COUNCIL_EVIDENCE_SENTINEL_001",

      capturedAt:
        new Date().toISOString(),

    };

  },

};

await bootCommunication(
  evidenceFileProvider,
);


        await bootCommunication();


        const gateway =
          new BicanhConsultationGateway();


        const result =
          await gateway.consult({

            requester:
              "COUNCIL",

            question:
              "Hãy cung cấp bằng chứng hiện tại.",

            kind:
              "EVIDENCE",
            securityContext:
  createCouncilConsultationTestSecurityContext(),

          });
          console.log(
  "\n===== COUNCIL 013.4 ACTUAL ANSWER =====\n",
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
          "GET_CONTENT",
        );


        expect(
          result.references,
        ).toContain(
          "GET_RUNTIME",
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
        )
          .toContain(
            "LIVE CONTENT:",
          );


        expect(
          result.answer,
        )
          .toContain(
            "Council Evidence Bundle",
          );


        expect(
          result.answer,
        )
          .toContain(
            "FILE EVIDENCE CONTENT:",
          );


        expect(
          result.answer,
        )
          .toContain(
            "COUNCIL_EVIDENCE_SENTINEL_001",
          );


        expect(
          result.answer,
        ).toContain(
          "Available: true",
        );


        expect(
          result.answer,
        ).toContain(
          "Content: true",
        );


        expect(
          result.answer,
        ).toContain(
          "Runtime: true",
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



        expect(
          result.answer,
        ).toContain(
          "Complete: true",
        );

      },
    );

  },
);
