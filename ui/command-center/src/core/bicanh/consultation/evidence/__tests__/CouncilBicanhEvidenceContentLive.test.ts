import { describe, expect, it } from "vitest";

import { queryBus } from "../../../../communication";
import { createTestSecurityContext } from "../../../../security/context/__tests__/createTestSecurityContext";

import {
  bootCommunication,
} from "../../../../kernel/boot/bootCommunication";

import {
  CouncilBicanhEvidenceContentInvocation,
} from "../CouncilBicanhEvidenceContentInvocation";


describe(
  "MCK-BI-CANH-CONSULTATION-013.1 — Council Live GET_CONTENT",
  () => {

    it(
      "Council requests live evidence content through Bí C?nh communication",
      async () => {

        await bootCommunication();


        expect(
          queryBus.listQueries(),
        ).toContain(
          "GET_CONTENT",
        );


        const invocation =
          new CouncilBicanhEvidenceContentInvocation();


        const result =
          invocation.invoke({
            securityContext: createTestSecurityContext(),            requester:
              "council.member.01",
          });


        expect(
          result.source,
        ).toBe(
          "BICANH",
        );


        expect(
          result.capability,
        ).toBe(
          "GET_CONTENT",
        );


        expect(
          result.available,
        ).toBe(
          true,
        );


        expect(
          result.content,
        ).toBeDefined();


        expect(
          result.retrievedAt,
        ).toBeDefined();

      },
    );

  },
);


