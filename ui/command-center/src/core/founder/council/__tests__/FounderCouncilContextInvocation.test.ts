import {
  describe,
  expect,
  it,
} from "vitest";

import {
  FounderCouncilRuntime,
} from "../FounderCouncilRuntime";

import {
  FounderCouncilContextInvocation,
} from "../FounderCouncilContextInvocation";


describe(
  "Founder Council Context Invocation",
  () => {


    it(
      "reads projected council decisions",
      () => {

        const runtime =
          new FounderCouncilRuntime();

        const store =
          runtime.start();


        store.save({
          id:
            "decision-001",

          question:
            "architecture",

          answer:
            "approved",

          source:
            "Council",

          createdAt:
            new Date().toISOString(),

        });


        const invocation =
          new FounderCouncilContextInvocation(
            runtime,
          );


        const result =
          invocation.invoke({
            question:
              "architecture",
          });


        expect(result)
          .toHaveLength(1);


        expect(result[0].decision)
          .toBe("approved");

      },
    );


  },
);