import { describe,
  it,
  expect,
 } from "vitest";


import { FounderCommandRuntime,
 } from "../FounderCommandRuntime";


describe(
  "FounderCommandRuntime",
  ()=>{


    it(
      "should manage founder command lifecycle",
      ()=>{


        const runtime =
          new FounderCommandRuntime({

            commandId:
              "command-001",

            status:
              "CREATED",

            updatedAt:
              Date.now(),

          });



        runtime.bindCommand(
          "ASSET_OPERATION",
          "Evolve MysticOS Core"
        );


        expect(
          runtime.getState().status
        )
        .toBe(
          "BOUND"
        );


        runtime.prepare();


        expect(
          runtime.getState().status
        )
        .toBe(
          "READY"
        );


        runtime.complete();


        expect(
          runtime.getState().status
        )
        .toBe(
          "COMPLETED"
        );


      }
    );


  }
);




