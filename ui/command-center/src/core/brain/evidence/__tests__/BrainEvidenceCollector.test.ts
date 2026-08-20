import {
 describe,
 expect,
 it,
} from "vitest";


import {
 BrainEvidenceCollector,
} from "../BrainEvidenceCollector";



describe(
 "BrainEvidenceCollector",

 () => {


  it(
   "collects mystic eye observation",

   () => {


    const collector =
      new BrainEvidenceCollector();


    const result =
      collector.collect(

       "EVIDENCE-001",

       {

        source:
          "MYSTIC_EYE",

        domain:
          "CODE",

        event:
          "FILE_CHANGED",

        payload:
          {
            file:
              "Example.ts",
          },

       },

      );


    expect(
      result.id,
    )
    .toBe(
      "EVIDENCE-001",
    );


    expect(
      result.observations.length,
    )
    .toBe(
      1,
    );


   },

  );


 }

);