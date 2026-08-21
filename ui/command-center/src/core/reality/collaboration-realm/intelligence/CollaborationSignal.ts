/**
 * Intelligence Output
 *
 */


export type CollaborationSignalType =

    | "LEARNING"

    | "RECOMMENDATION"

    | "WARNING"

    | "OPPORTUNITY";





export interface CollaborationSignal {


    id:string;


    type:

      CollaborationSignalType;



    message:string;



    confidence:number;



    createdAt:string;


}