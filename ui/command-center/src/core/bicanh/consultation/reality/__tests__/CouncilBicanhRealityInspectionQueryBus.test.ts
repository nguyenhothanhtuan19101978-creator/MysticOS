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

import {
  createTestSecurityContext,
} from "../../../../security/context/__tests__/createTestSecurityContext";

import type {
  CouncilBicanhRealityInspectionResponse,
} from "../CouncilBicanhRealityInspectionContract";

describe(
  "Council INSPECT_REALITY QueryBus boundary",
  () => {
    it(
      "routes INSPECT_REALITY through the production QueryBus boundary",
      async () => {
        await bootCommunication();

        const securityContext =
          createTestSecurityContext();

        const response =
          await queryBus.executeAsync<
            CouncilBicanhRealityInspectionResponse
          >({
            name:
              "INSPECT_REALITY",

            payload: {
              requester:
                "COUNCIL-REALITY-QUERYBUS-TEST",

              workId:
                "MCK-REALITY-QUERYBUS-001",

              question:
                "What is present in the current browser reality?",

              securityContext,
            },
          });

        expect(response).not.toBeNull();

        expect(response.capability).toBe(
          "INSPECT-REALITY",
        );

        expect(
          typeof response.available,
        ).toBe("boolean");

        expect(
          response.capturedAt,
        ).toEqual(expect.any(String));
      },
      15000,
    );
  },
);