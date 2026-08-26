import {
  describe,
  expect,
  it,
} from "vitest";

import {
  bootCommunication,
} from "../../../../kernel/boot/bootCommunication";

import {
  BicanhConsultationGateway,
} from "../../BicanhConsultationGateway";


describe(
  "MCK-BI-CANH-DASHBOARD-READ-004 Council dashboard consultation",
  () => {

    it(
      "answers a dashboard question through GET_DASHBOARD_SNAPSHOT",
      async () => {

        await bootCommunication();


        const gateway =
          new BicanhConsultationGateway();


        const response =
          gateway.consult({
  requester:
    "COUNCIL",

  kind:
    "EVIDENCE",

  question:
    "Bí Cảnh, dashboard hiện tại có nội dung gì?",
});


        expect(
          response.source,
        ).toBe(
          "BICANH",
        );


        expect(
          response.answer,
        ).toContain(
          "LIVE DASHBOARD",
        );


        expect(
          response.references,
        ).toContain(
          "GET_DASHBOARD_SNAPSHOT",
        );

        console.log(
          "=== COUNCIL DASHBOARD ANSWER ===",
        );

        console.log(
          response.answer,
        );

      },
    );

  },
);