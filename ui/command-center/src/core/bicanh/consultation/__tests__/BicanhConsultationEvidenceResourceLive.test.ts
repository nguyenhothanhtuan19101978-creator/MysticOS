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


describe(
  "MCK-BI-CANH-CONSULTATION-016 — Council Directed Evidence Resource",
  () => {

    it(
      "Council receives the exact file explicitly requested through Bí Cảnh",
      async () => {

        document.body.innerHTML = `
          <main>
            <h1>MysticOS</h1>
            <p>Council Directed Evidence Resource</p>
            <button type="button">
              Consultation
            </button>
          </main>
        `;


        await bootCommunication();


        const gateway =
          new BicanhConsultationGateway();


        const resource =
          "http://localhost:5173/evidence/MCK-BI-CANH-CONSULTATION-RESOURCE-001.txt";


        const result =
          await gateway.consult({

            requester:
              "COUNCIL",

            question:
              "Hãy lấy đúng evidence resource mà Hội đồng chỉ định.",

            kind:
              "EVIDENCE",

            resource,

          });


        console.log(
          "\n===== COUNCIL 016 DIRECTED RESOURCE =====\n",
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
          "FILE EVIDENCE CONTENT:",
        );


        expect(
          result.answer,
        ).toContain(
          "COUNCIL_CUSTOM_RESOURCE_SENTINEL_001",
        );


        expect(
          result.answer,
        ).toContain(
          resource,
        );

      },
    );

  },
);
