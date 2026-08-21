/**
 * MCK-TEMPLE-REALITY-008.1
 *
 * Artifact inside Collaborative Realm
 *
 */


export interface RealmArtifact {


    id:string;


    name:string;


    path:string;


    owner:string;


    type:

      | "FILE"
      | "EVIDENCE"
      | "REPORT"
      | "CODE"
      | "DESIGN";


    purpose:string;


    createdAt:string;



}