/**
 * MCK-BRAIN-EVIDENCE-002-A
 *
 * Brain Evidence Retrieval Intelligence
 *
 * Responsibility:
 * - Search historical evidence
 * - Provide memory access for Architect
 */


import type {

 BrainEvidenceRecord,

} from "../contracts/BrainEvidenceContract";



import {

 BrainEvidenceMemoryStore,

} from "../memory/BrainEvidenceMemoryStore";




export interface BrainEvidenceQuery {


 id?:
   string;


 domain?:
   string;


 file?:
   string;


}



export class BrainEvidenceRetrieval {


 private readonly store:
   BrainEvidenceMemoryStore;



 constructor(

  store:
   BrainEvidenceMemoryStore,

 )
 {

  this.store =
    store;

 }






 find(

  query:
    BrainEvidenceQuery,

 ):
 BrainEvidenceRecord[] {


  return this.store
    .getAll()
    .filter(

     (record) => {


      if(
       query.id &&
       record.id !== query.id
      )
      {
       return false;
      }



      if(
       query.domain
      )
      {

       const matched =
        record.observations
          .some(

           observation =>

            observation.domain ===
              query.domain

          );


       if(!matched)
       {
        return false;
       }

      }




      if(
       query.file
      )
      {

       if(
        record.change.file !==
          query.file
       )
       {
        return false;
       }

      }



      return true;


     }

    );

 }


}