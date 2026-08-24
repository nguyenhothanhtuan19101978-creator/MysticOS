import { describe, expect, it, vi } from "vitest";

import { queryBus } from "../../../../communication";

import {
  CouncilBicanhEvidenceRuntimeInvocation,
} from "../CouncilBicanhEvidenceRuntimeInvocation";

describe(
  "MCK-BI-CANH-CONSULTATION-013.2 — Council Live GET_RUNTIME",
  () => {

    it(
      "allows Council to request live runtime evidence through Bí C?nh",
      () => {

        const liveRuntime = {
          source: {
            title: "MysticOS Runtime",
            route: "/",
          },

          rendering: {
            hasRenderableSurface: true,
          },

          health: {
            errors: [],
            warnings: [],
          },
        };

        const executeSpy =
          vi.spyOn(
            queryBus,
            "execute",
          ).mockReturnValue(
            liveRuntime,
          );

        const invocation =
          new CouncilBicanhEvidenceRuntimeInvocation();

        const result =
          invocation.invoke({
            requester:
              "council.member.01",
          });

        expect(
          executeSpy,
        ).toHaveBeenCalledWith({
          name: "GET_RUNTIME",
        });

        expect(
          result.source,
        ).toBe("BICANH");

        expect(
          result.capability,
        ).toBe("GET_RUNTIME");

        expect(
          result.available,
        ).toBe(true);

        expect(
          result.runtime,
        ).toEqual(liveRuntime);

        expect(
          result.retrievedAt,
        ).toBeDefined();

        executeSpy.mockRestore();
      },
    );

    it(
      "reports unavailable when GET_RUNTIME returns no runtime",
      () => {

        const executeSpy =
          vi.spyOn(
            queryBus,
            "execute",
          ).mockReturnValue(
            null,
          );

        const invocation =
          new CouncilBicanhEvidenceRuntimeInvocation();

        const result =
          invocation.invoke({
            requester:
              "council.member.02",
          });

        expect(
          executeSpy,
        ).toHaveBeenCalledWith({
          name: "GET_RUNTIME",
        });

        expect(
          result.available,
        ).toBe(false);

        expect(
          result.capability,
        ).toBe("GET_RUNTIME");

        executeSpy.mockRestore();
      },
    );
  },
);
