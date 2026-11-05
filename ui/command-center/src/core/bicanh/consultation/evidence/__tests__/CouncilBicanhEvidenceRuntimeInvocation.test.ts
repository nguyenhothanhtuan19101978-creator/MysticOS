import {
  createTestSecurityContext,
} from "../../../../security/context/__tests__/createTestSecurityContext";
import {
  describe,
  expect,
  it,
  vi,
} from "vitest";


import {
  queryBus,
} from "../../../../communication";


import {
  CouncilBicanhEvidenceRuntimeInvocation,
} from "../CouncilBicanhEvidenceRuntimeInvocation";


describe(
  "MCK-BI-CANH-CONSULTATION-013.2 â€” Council Live GET_RUNTIME",
  () => {

    it(
      "allows Council to request live runtime evidence through BÃ­ Cáº£nh",
      async () => {

        const executeSpy =
          vi.spyOn(
            queryBus,
            "executeAsync",
          );


        executeSpy.mockResolvedValue({

          source: {

            url:
              "http://localhost:5173/",

            route:
              "/",

            title:
              "command-center",

          },

          capability:
            "GET_RUNTIME",

          available:
            true,

          capturedAt:
            new Date().toISOString(),

          document: {

            readyState:
              "complete",

            hasBody:
              true,

            bodyChildCount:
              1,

          },

          runtime: {

            userAgent:
              "test",

            online:
              true,

          },

          rendering: {

            hasRenderableSurface:
              true,

          },

          health: {

            errors:
              [],

            warnings:
              [],

          },

          retrievedAt:
            new Date().toISOString(),

        });

        const securityContext =
           createTestSecurityContext();
        const invocation =
          new CouncilBicanhEvidenceRuntimeInvocation();


        const response =
          await invocation.invoke({
            securityContext,
            requester:
              "council.member.01",

          });


        expect(
          executeSpy,
        )
          .toHaveBeenCalledWith({

            name:
              "GET_RUNTIME",

            payload: {

  requester:
    "council.member.01",

  securityContext,

},

          });


        expect(
          response,
        )
          .toBeDefined();


        expect(
          response.capability,
        )
          .toBe(
            "GET_RUNTIME",
          );


        expect(
          response.available,
        )
          .toBe(
            true,
          );


        executeSpy.mockRestore();

      },
    );


    it(
      "reports unavailable when GET_RUNTIME returns no runtime",
      async () => {

        const executeSpy =
          vi.spyOn(
            queryBus,
            "executeAsync",
          );


        executeSpy.mockResolvedValue(
          null,
        );

        const securityContext =
           createTestSecurityContext();
        const invocation =
          new CouncilBicanhEvidenceRuntimeInvocation();


        const response =
          await invocation.invoke({
            securityContext,
            requester:
              "council.member.02",

          });


        expect(
  executeSpy,
)
  .toHaveBeenCalledWith({

    name:
      "GET_RUNTIME",

    payload: {

      requester:
        "council.member.02",

      securityContext,

    },

  });

        expect(
          response,
        )
          .toBeDefined();


        expect(
          response.capability,
        )
          .toBe(
            "GET_RUNTIME",
          );


        expect(
          response.available,
        )
          .toBe(
            false,
          );


        expect(
          response.health.errors,
        )
          .toContain(
            "GET_RUNTIME unavailable",
          );


        executeSpy.mockRestore();

      },
    );

  },
);


