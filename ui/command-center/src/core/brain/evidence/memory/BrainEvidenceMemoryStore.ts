/**
 * MCK-BRAIN-EVIDENCE-001-C
 *
 * Brain Evidence Memory Store
 *
 * Responsibility:
 * - Store validated evidence records
 * - Retrieve historical evolution evidence
 *
 * This is an in-memory boundary.
 * Persistent database belongs to future memory layer.
 */


import type {

 BrainEvidenceRecord,

} from "../contracts/BrainEvidenceContract";



export class BrainEvidenceMemoryStore {


 private readonly records:
   Map<string, BrainEvidenceRecord>;



 constructor() {

  this.records =
    new Map<
      string,
      BrainEvidenceRecord
    >();

 }



 save(

  record:
    BrainEvidenceRecord,

 ):
 BrainEvidenceRecord {


  this.records.set(

   record.id,

   record,

  );


  return record;

 }



 get(

  id:
    string,

 ):
 BrainEvidenceRecord | undefined {


  return this.records.get(
    id,
  );

 }



 getAll():

 BrainEvidenceRecord[] {


  return Array.from(

   this.records.values(),

  );

 }



 has(

  id:
    string,

 ):
 boolean {


  return this.records.has(
    id,
  );

 }



 clear():

 void {


  this.records.clear();


 }

}