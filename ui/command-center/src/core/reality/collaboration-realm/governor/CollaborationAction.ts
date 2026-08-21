/**
 *
 * Collaboration Action
 *
 */



export type CollaborationActionType =


    | "SHARE_ARTIFACT"

    | "CREATE_MEMORY"

    | "NOTIFY_MEMBER"

    | "ASSIGN_TASK";





export interface CollaborationAction {


    id:string;


    type:

    CollaborationActionType;



    target:string;



    payload:any;



    createdAt:string;


}