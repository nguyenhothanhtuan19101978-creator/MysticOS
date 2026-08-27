import { describe,
  it,
  expect,
 } from "vitest";


import { FounderContinuityExperienceRuntime,
 } from "../FounderContinuityExperienceRuntime";


describe(
  "FounderContinuityExperienceRuntime",
  ()=>{


    it(
      "should observe founder experience context",
      ()=>{


        const runtime =
          new FounderContinuityExperienceRuntime({

            founderId:
              "founder-001",

            continuityState:
              "STABLE",

            strategicMemory:
              [
                "Architecture stable"
              ],

            activityTrail:
              [
                "Decision",
                "Action"
              ],

            updatedAt:
              Date.now(),

          });



        const context =
          runtime.observe();



        expect(
          context.founderId
        )
        .toBe(
          "founder-001"
        );


        expect(
          runtime.getRuntimeState().active
        )
        .toBe(
          true
        );


      });



    it(
      "should shutdown experience runtime",
      ()=>{


        const runtime =
          new FounderContinuityExperienceRuntime({

            founderId:
              "founder-001",

            continuityState:
              "INITIAL",

            strategicMemory:
              [],

            activityTrail:
              [],

            updatedAt:
              Date.now(),

          });



        runtime.shutdown();



        expect(
          runtime.getRuntimeState().active
        )
        .toBe(
          false
        );


      }
    );


  }
);


