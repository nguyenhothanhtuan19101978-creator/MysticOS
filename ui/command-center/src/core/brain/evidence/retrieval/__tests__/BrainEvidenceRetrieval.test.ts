import {
 describe,
 expect,
 it,
} from "vitest";


import {

 BrainEvidenceMemoryStore,

} from "../../memory/BrainEvidenceMemoryStore";


import {

 BrainEvidenceRetrieval,

} from "../BrainEvidenceRetrieval";


import {

 createBrainEvidenceRecord,

} from "../../contracts/BrainEvidenceContract";



describe(

 "BrainEvidenceRetrieval",

 () => {


  it(

   "finds evidence by domain",

   () => {


    const store =
      new BrainEvidenceMemoryStore();



    const record =
      createBrainEvidenceRecord(
        "EYE-001",
      );


    record.observations.push(
     {

      source:
        "MYSTIC_EYE",

      domain:
        "CODE",

      event:
        "FILE_CHANGED",

      payload:
        {},

     }
    );



    store.save(
      record,
    );



    const retrieval =
      new BrainEvidenceRetrieval(
        store,
      );



    const result =
      retrieval.find(
       {
        domain:
          "CODE",
       },
      );



    expect(
      result.length,
    )
    .toBe(
      1,
    );


   },

  );


 }

);