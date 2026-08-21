/**
 * MCK-TEMPLE-REALITY-009
 *
 * Collaboration Activity
 *
 */


export type CollaborationActivityType =

    | "MEMBER_JOINED"

    | "ARTIFACT_CREATED"

    | "ARTIFACT_SHARED"

    | "ARTIFACT_OBSERVED"

    | "MEMORY_CREATED"

    | "MEMORY_LEARNED";





export interface CollaborationActivity {


    id:string;


    type:

      CollaborationActivityType;


    actor:string;


    target?:string;


    timestamp:string;


}