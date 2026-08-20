/**
 * MCK-BRAIN-EVIDENCE-001-B
 *
 * Brain Evidence Collector Runtime
 *
 * Responsibility:
 * - Collect observations from Mystic Eye
 * - Normalize into Brain Evidence Record
 * - Prepare evidence for memory layer
 */


import {
  createBrainEvidenceRecord,
} from "./contracts/BrainEvidenceContract";


import type {

 BrainEvidenceRecord,

 BrainEvidenceObservation,

} from "./contracts/BrainEvidenceContract";



export class BrainEvidenceCollector {


 collect(

  id:string,

  observation:
    BrainEvidenceObservation,

 ):
 BrainEvidenceRecord {


  const record =
    createBrainEvidenceRecord(
      id,
    );


  record.observations.push(
    observation,
  );


  return record;


 }



 collectMany(

  id:string,

  observations:
    BrainEvidenceObservation[],

 ):
 BrainEvidenceRecord {


  const record =
    createBrainEvidenceRecord(
      id,
    );


  record.observations =
    [
      ...observations,
    ];


  return record;


 }



 validate(

  record:
    BrainEvidenceRecord,

 ):
 BrainEvidenceRecord {


  record.status =
    "VALIDATED";


  return record;


 }


}