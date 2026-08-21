/**
 * Collaborative Realm Event
 *
 */


export type RealmEventType =

    | "MEMBER_JOINED"
    | "ARTIFACT_CREATED"
    | "ARTIFACT_SHARED"
    | "MEMBER_LEFT";




export interface RealmEvent {


    id:string;


    type:RealmEventType;


    actor:string;


    payload:any;


    timestamp:string;


}