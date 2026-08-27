import { describe, it, expect } from "vitest";

import { 
  createFounderContinuityState
} from "../FounderContinuityState";

import {
  FounderContinuityProjection
} from "../FounderContinuityProjection";

describe(
  "FounderContinuityProjection",
  ()=>{


    it(
      "should project continuity state into experience context",
      ()=>{


        const state =
          createFounderContinuityState(
            "founder-001"
          );


        state.previousDecision =
          "Build MysticOS";


        state.latestAction =
          "Create Founder Domain";


        state.feedbackHistory.push(
          "Architecture stable"
        );


        state.adaptationNotes.push(
          "Improve continuity"
        );


        state.continuityScore = 1;



        const projection =
          new FounderContinuityProjection();



        const view =
          projection.project(
            state
          );



        expect(
          view.founderId
        )
        .toBe(
          "founder-001"
        );


        expect(
          view.lastDecision
        )
        .toBe(
          "Build MysticOS"
        );


        expect(
          view.learningSignals.length
        )
        .toBe(2);


        expect(
          view.continuityLevel
        )
        .toBe(1);

      }
    );

  }
);




