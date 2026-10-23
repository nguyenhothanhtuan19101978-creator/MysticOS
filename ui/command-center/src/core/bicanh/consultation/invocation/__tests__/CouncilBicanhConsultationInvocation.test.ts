import {
  beforeEach,
  describe,
  expect,
  it,
} from "vitest";

import {
  CouncilBicanhConsultationInvocation,
} from "../CouncilBicanhConsultationInvocation";

import {
  createCouncilConsultationTestSecurityContext,
} from "../../channel/__tests__/CouncilConsultationSecurityTestContext";

import {
  bootCommunication,
} from "../../../../kernel/boot/bootCommunication";


describe(
  "Council → Bí Cảnh Consultation Invocation",
  () => {

    beforeEach(
      async () => {
        await bootCommunication();
      },
    );


    it(
      "invokes Bí Cảnh directly for a council member",
      async () => {

        const invocation =
          new CouncilBicanhConsultationInvocation();


        const result =
          await invocation.invoke({

            requester:
              "COUNCIL_MEMBER",

            question:
              "Làm thế nào để lấy evidence?",

            kind:
              "EVIDENCE",

            securityContext:
              createCouncilConsultationTestSecurityContext(),

          });


        expect(
          result.invoked,
        ).toBe(true);


        expect(
          result.requester,
        ).toBe(
          "COUNCIL_MEMBER",
        );


        expect(
          result.consultation.source,
        ).toBe(
          "BICANH",
        );


        expect(
          result.consultation.answer.length,
        ).toBeGreaterThan(0);


        expect(
          result.consultation.references.length,
        ).toBeGreaterThan(0);


        expect(
          result.consultation.grounding.grounded,
        ).toBe(true);

      },
    );


    it(
      "supports HOW consultation",
      async () => {

        const invocation =
          new CouncilBicanhConsultationInvocation();


        const result =
          await invocation.invoke({

            requester:
              "COUNCIL_MEMBER",

            question:
              "Làm thế nào để truy vấn capability?",

            kind:
              "HOW",

            securityContext:
              createCouncilConsultationTestSecurityContext(),

          });


        expect(
          result.invoked,
        ).toBe(true);


        expect(
          result.consultation.source,
        ).toBe(
          "BICANH",
        );

      },
    );


    it(
      "supports WHERE consultation",
      async () => {

        const invocation =
          new CouncilBicanhConsultationInvocation();


        const result =
          await invocation.invoke({

            requester:
              "COUNCIL_MEMBER",

            question:
              "Chức năng này ở đâu?",

            kind:
              "WHERE",

            securityContext:
              createCouncilConsultationTestSecurityContext(),

          });


        expect(
          result.invoked,
        ).toBe(true);


        expect(
          result.consultation.references.length,
        ).toBeGreaterThan(0);

      },
    );


    it(
      "014.6 autonomously acquires live evidence for an operational question",
      async () => {

        const invocation =
          new CouncilBicanhConsultationInvocation();


        const result =
          await invocation.invoke({

            requester:
              "COUNCIL_MEMBER",

            question:
              "Đánh giá tình trạng hiện tại của hệ thống và cho biết cần làm gì tiếp theo.",

            kind:
              "STATUS",

            securityContext:
              createCouncilConsultationTestSecurityContext(),

          });


        expect(
          result.invoked,
        ).toBe(true);


        expect(
          result.consultation.source,
        ).toBe(
          "BICANH",
        );


        expect(
          result.consultation.answer.length,
        ).toBeGreaterThan(0);


        expect(
          result.consultation.references,
        ).toContain(
          "GET_EVIDENCE_BUNDLE",
        );


        expect(
          result.consultation.grounding.grounded,
        ).toBe(true);

      },
    );

  },
);