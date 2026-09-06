import { describe, expect, it, vi } from "vitest";

import { queryBus } from "../../../../communication";
import { createTestSecurityContext } from "../../../../security/context/__tests__/createTestSecurityContext";

import {
  CouncilBicanhEvidenceContentSurface,
} from "../CouncilBicanhEvidenceContentSurface";


describe(
  "MCK-BI-CANH-CONSULTATION-013.2 � Council GET_CONTENT Request Surface",
  () => {

    it(
      "provides a direct Council request surface to B� C?nh",
      () => {

        const liveContent = {
          checkpoint:
            "MCK-BI-CANH-CONSULTATION-013.2",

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


        const surface =
          new CouncilBicanhEvidenceContentSurface();


        const result =
          surface.getContent({
            requester:
            
              "council.member.01",
            securityContext:
              createTestSecurityContext(),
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
      "preserves unavailable state when B� C?nh has no content",
      () => {

        const executeSpy =
          vi.spyOn(
            queryBus,
            "execute",
          ).mockReturnValue(
            null,
          );


        const surface =
          new CouncilBicanhEvidenceContentSurface();


        const result =
          surface.getContent({
            requester:
              "council.member.02",
            securityContext:
                createTestSecurityContext(),
          });


        expect(executeSpy).toHaveBeenCalledWith({
  name: "GET_CONTENT",
  payload: {
    requester: "council.member.02",
    securityContext: expect.any(Object),
  },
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
          false,
        );


        executeSpy.mockRestore();
      },
    );

  },
);

