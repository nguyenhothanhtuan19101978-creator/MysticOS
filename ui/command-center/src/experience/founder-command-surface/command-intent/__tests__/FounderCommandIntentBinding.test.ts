import { describe,
  it,
  expect,
 } from "vitest";


import {
  FounderCommandIntentBinding
} from "../FounderCommandIntentBinding";

describe(
  "FounderCommandIntentBinding",
  ()=>{


    it(
      "should bind founder intent into domain command",
      ()=>{


        const binding =
          new FounderCommandIntentBinding();


        const command =
          binding.bind({

            intentId:
              "intent-001",

            type:
              "ASSET_OPERATION",

            target:
              "mysticos-core",

            instruction:
              "Evolve Founder Domain",

            createdAt:
              Date.now(),

          });



        expect(
          command.commandType
        )
        .toBe(
          "ASSET_OPERATION"
        );


        expect(
          command.payload
        )
        .toBe(
          "Evolve Founder Domain"
        );


        expect(
          command.source
        )
        .toBe(
          "FOUNDER_SURFACE"
        );


      }
    );


  }
);




