import { describe,
  it,
  expect,
 } from "vitest";


import {
  FounderAssetControl
} from "../FounderAssetControl";


describe(
  "FounderAssetControl",
  ()=>{


    it(
      "should control asset command lifecycle",
      ()=>{


        const control =
          new FounderAssetControl({

            assetId:
              "mysticos-core",

            status:
              "IDLE",

            updatedAt:
              Date.now(),

          });



        const command =
          control.createAssetCommand(
            "EVOLVE"
          );


        expect(
          command.assetId
        )
        .toBe(
          "mysticos-core"
        );


        expect(
          control.getState().status
        )
        .toBe(
          "COMMAND_CREATED"
        );


        control.prepareExecution();


        expect(
          control.getState().status
        )
        .toBe(
          "WAITING_EXECUTION"
        );


        control.complete();


        expect(
          control.getState().status
        )
        .toBe(
          "COMPLETED"
        );


      }
    );


  }
);


