import {
 describe,
 expect,
 it,
} from "vitest";


import {

 BrainEvidenceMemoryStore,

} from "../BrainEvidenceMemoryStore";


import {

 createBrainEvidenceRecord,

} from "../../contracts/BrainEvidenceContract";



describe(

 "BrainEvidenceMemoryStore",

 () => {


  it(

   "stores and retrieves evidence",

   () => {


    const store =
      new BrainEvidenceMemoryStore();



    const record =
      createBrainEvidenceRecord(
        "MCK-001",
      );



    store.save(
      record,
    );



    const result =
      store.get(
        "MCK-001",
      );



    expect(
      result?.id,
    )
    .toBe(
      "MCK-001",
    );


   },

  );



 }

);