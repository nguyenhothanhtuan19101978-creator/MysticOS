import { describe,
  it,
  expect,
 } from "vitest";


import { FounderUnifiedControl,
 } from "../FounderUnifiedControl";


describe(
  "FounderUnifiedControl",
  ()=>{


    it(
      "should unify founder operational controls",
      ()=>{


        const control =
          new FounderUnifiedControl({

            sessionId:
              "session-001",

            mode:
              "IDLE",

            updatedAt:
              Date.now(),

          });



        const assetCommand =
          control.activateAssetOperation(
            "MysticOS Core"
          );


        expect(
          assetCommand.mode
        )
        .toBe(
          "ASSET_OPERATION"
        );



        const decisionCommand =
          control.activateDecisionOperation(
            "Founder Experience Direction"
          );


        expect(
          decisionCommand.mode
        )
        .toBe(
          "DECISION_OPERATION"
        );



        const combinedCommand =
          control.activateCombinedMode(
            "MysticOS Evolution"
          );


        expect(
          combinedCommand.mode
        )
        .toBe(
          "COMBINED"
        );


      }
    );


  }
);


