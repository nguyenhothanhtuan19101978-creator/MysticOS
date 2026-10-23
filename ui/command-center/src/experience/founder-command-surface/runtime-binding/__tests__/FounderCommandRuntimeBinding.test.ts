import { describe,
  it,
  expect,
 } from "vitest";


import { FounderCommandRuntimeBinding,
 } from "../FounderCommandRuntimeBinding";


import { FounderExperienceRuntime,
 } from "../../experience-runtime/FounderExperienceRuntime";


describe(
  "FounderCommandRuntimeBinding",
  ()=>{


    it(
      "should bind runtime into command experience context",
      ()=>{


        const runtime =
          new FounderExperienceRuntime({

            runtimeId:
              "runtime-001",

            status:
              "INITIALIZING",

            updatedAt:
              Date.now(),

          });



        runtime.activate(
          "Founder Command Surface"
        );


        runtime.receiveSignal({

          source:
            "Operational Feedback",

          message:
            "Reality aligned",

          createdAt:
            Date.now(),

        });



        const binding =
          new FounderCommandRuntimeBinding();



        const context =
          binding.bind(
            runtime
          );



        expect(
          context.mission
        )
        .toBe(
          "Founder Command Surface"
        );


        expect(
          context.reflectionSignal
        )
        .toBe(
          "Reality aligned"
        );


      }
    );


  }
);




