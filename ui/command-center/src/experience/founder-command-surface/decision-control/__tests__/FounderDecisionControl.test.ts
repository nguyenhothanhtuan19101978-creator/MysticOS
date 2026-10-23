import { describe,
  it,
  expect,
 } from "vitest";


import { FounderDecisionControl,
 } from "../FounderDecisionControl";


describe(
  "FounderDecisionControl",
  ()=>{


    it(
      "should manage founder decision lifecycle",
      ()=>{


        const control =
          new FounderDecisionControl({

            decisionId:
              "decision-001",

            statement:
              "",

            status:
              "DRAFT",

            updatedAt:
              Date.now(),

          });



        const command =
          control.createDecision(
            "Continue MysticOS Founder Experience"
          );


        expect(
          command.source
        )
        .toBe(
          "FOUNDER_SURFACE"
        );


        expect(
          control.getState().status
        )
        .toBe(
          "DRAFT"
        );


        control.confirm();


        expect(
          control.getState().status
        )
        .toBe(
          "CONFIRMED"
        );


        control.forwardToDomain();


        expect(
          control.getState().status
        )
        .toBe(
          "FORWARDED"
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


