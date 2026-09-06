import { describe, expect, it, vi } from "vitest";

import { queryBus } from "../../../../communication";
import { createTestSecurityContext } from "../../../../security/context/__tests__/createTestSecurityContext";

import {
  CouncilBicanhEvidenceContentInvocation,
} from "../CouncilBicanhEvidenceContentInvocation";

describe(
  "MCK-BI-CANH-CONSULTATION-013.1 � Council Live GET_CONTENT Verification",
  () => {
    it(
      "allows Council to request live evidence content through B� C?nh",
      () => {
        const liveContent = {
          checkpoint:
            "MCK-BI-CANH-CONSULTATION-013.1",

          source:
            "BICANH",

          content:
            "LIVE EVIDENCE CONTENT",
        };

        const executeSpy =
          vi.spyOn(
            queryBus,
            "execute",
          ).mockReturnValue(
            liveContent,
          );

        const invocation =
          new CouncilBicanhEvidenceContentInvocation();

        const result =
          invocation.invoke({
            securityContext: createTestSecurityContext(),            requester:
              "council.member.01",
          });

        expect(executeSpy).toHaveBeenCalledWith({
  name: "GET_CONTENT",
  payload: {
    requester: "council.member.01",
    securityContext: expect.any(Object),
  },
});

        expect(
          result.source,
        ).toBe("BICANH");

        expect(
          result.capability,
        ).toBe("GET_CONTENT");

        expect(
          result.available,
        ).toBe(true);

        expect(
          result.content,
        ).toEqual(
          liveContent,
        );

        expect(
          result.retrievedAt,
        ).toBeDefined();

        executeSpy.mockRestore();
      },
    );

    it(
      "reports unavailable when GET_CONTENT returns no content",
      () => {
        const executeSpy =
          vi.spyOn(
            queryBus,
            "execute",
          ).mockReturnValue(
            null,
          );

        const invocation =
          new CouncilBicanhEvidenceContentInvocation();

        const result =
          invocation.invoke({
            securityContext: createTestSecurityContext(),            requester:
              "council.member.02",
          });

        expect(executeSpy).toHaveBeenNthCalledWith(1, {
  name: "GET_CONTENT",
  payload: {
    requester: "council.member.02",
    securityContext: expect.any(Object),
  },
});



        expect(
          result.available,
        ).toBe(false);

        expect(
          result.capability,
        ).toBe("GET_CONTENT");

        executeSpy.mockRestore();
      },
    );
  },
);


