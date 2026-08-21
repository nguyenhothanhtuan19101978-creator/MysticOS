/**
 * Artifact Transfer Event
 *
 */


export type ArtifactTransferEventType =

    | "REQUESTED"

    | "APPROVED"

    | "TRANSFERRED"

    | "RECEIVED";




export interface ArtifactTransferEvent {


    id:string;


    type:

      ArtifactTransferEventType;



    artifactId:string;


    actor:string;


    timestamp:string;


}