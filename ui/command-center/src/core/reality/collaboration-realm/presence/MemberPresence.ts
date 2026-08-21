/**
 * Member Presence Entity
 *
 */


import {

 PresenceStatus

}

from "./PresenceStatus";





export interface MemberPresence {


    memberId:string;


    name:string;


    role:string;


    status:

      PresenceStatus;



    currentActivity:string;



    observingArtifact?:string;



    capabilities:string[];



    joinedAt:string;



    lastHeartbeat:string;


}