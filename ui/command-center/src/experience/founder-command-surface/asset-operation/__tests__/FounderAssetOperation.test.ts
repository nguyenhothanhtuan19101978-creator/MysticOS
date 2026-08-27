import { describe,
  it,
  expect,
 } from "vitest";


import {
  FounderAssetOperation
} from "../FounderAssetOperation";

describe(
  "FounderAssetOperation",
  ()=>{


    it(
      "should create founder asset command",
      ()=>{


        const operation =
          new FounderAssetOperation();


        const command =
          operation.createCommand(
            "founder-domain",
            "EVOLVE"
          );


        expect(
          command.assetId
        )
        .toBe(
          "founder-domain"
        );


        expect(
          command.action
        )
        .toBe(
          "EVOLVE"
        );


      }
    );


    it(
      "should prepare asset operation intent",
      ()=>{


        const operation =
          new FounderAssetOperation();


        const result =
          operation.processIntent({

            assetId:
              "mysticos-core",

            action:
              "INSPECT",

            createdAt:
              Date.now(),

          });


        expect(
          result.accepted
        )
        .toBe(
          true
        );


      }
    );


  }
);


