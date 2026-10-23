import { describe,
  it,
  expect,
 } from "vitest";


import {
  createFounderContinuityState
} from "../FounderContinuityState";


import { FounderContinuityRuntime,
 } from "../FounderContinuityRuntime";


describe(
  "FounderContinuityRuntime",
  ()=>{


    it(
      "should maintain founder continuity thread",
      ()=>{


        const runtime =
          new FounderContinuityRuntime(
            createFounderContinuityState(
              "founder-001"
            )
          );


        runtime.dispatch({
          type:
            "DECISION_RECORDED",

          value:
            "Build MysticOS Core"
        });


        runtime.dispatch({
          type:
            "FEEDBACK_RECEIVED",

          value:
            "Architecture stable"
        });


        const state =
          runtime.getState();


        expect(
          state.previousDecision
        )
        .toBe(
          "Build MysticOS Core"
        );


        expect(
          state.feedbackHistory.length
        )
        .toBe(1);


      });

  }
);




