import {
  describe,
  expect,
  it,
} from "vitest";

import {
  CouncilConsultationSurface,
} from "../CouncilConsultationSurface";

import {
  createCouncilConsultationTestSecurityContext,
} from "../../channel/__tests__/CouncilConsultationSecurityTestContext";

describe(
  "MCK-BI-CANH-CONSULTATION-011",
  () => {

    it(
      "provides a grounded council consultation surface",
      () => {

        const surface =
          new CouncilConsultationSurface();

        const result =
          surface.ask({

            requester:
              "council.surface",

            question:
              "Bằng chứng ở đâu?",

            kind:
              "EVIDENCE",

            securityContext:
              createCouncilConsultationTestSecurityContext(),

          });

        expect(
          result.status,
        ).toBe(
          "ANSWERED",
        );

        expect(
          result.answer,
        ).toBeTruthy();

        expect(
          result.grounded,
        ).toBe(true);

        expect(
          result.references.length,
        ).toBeGreaterThan(0);

      },
    );


    it(
      "preserves the current consultation state",
      () => {

        const surface =
          new CouncilConsultationSurface();

        surface.ask({

          requester:
            "council.surface",

          question:
            "Làm thế nào để lấy evidence?",

          kind:
            "HOW",

          securityContext:
            createCouncilConsultationTestSecurityContext(),

        });

        const current =
          surface.current();

        expect(
          current.status,
        ).toBe(
          "ANSWERED",
        );

        expect(
          current.request?.requester,
        ).toBe(
          "council.surface",
        );

      },
    );

  },
);