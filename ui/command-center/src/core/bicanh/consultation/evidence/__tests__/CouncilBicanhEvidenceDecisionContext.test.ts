import {
  describe,
  expect,
  it,
} from "vitest";


import {
  queryBus,
} from "../../../../communication";


import {
  bootCommunication,
} from "../../../../kernel/boot/bootCommunication";


describe(
  "MCK-BI-CANH-CONSULTATION-014.3 — Council Evidence Decision Context",
  () => {


    it(
      "creates decision context from Bí Cảnh Evidence",
      async () => {


        await bootCommunication();


        const context =
          queryBus.execute<any>({
            name:
              "GET_BICANH_EVIDENCE_DECISION_CONTEXT",

            payload: {

              requester:
                "COUNCIL",

              checkpoint:
                "CURRENT",

              question:
                "Can Council evaluate current Reality state?",

            },

          });


        expect(context)
          .not
          .toBeNull();


        expect(context.kind)
          .toBe(
            "COUNCIL_BICANH_EVIDENCE_DECISION_CONTEXT",
          );


        expect(context.assessment)
          .toBeDefined();


        expect(context.guidance)
          .toBeTruthy();


        expect(context.constraints.length)
          .toBeGreaterThan(0);

      },
    );

  },
);