/**
 *
 * MCK-TEMPLE-REALITY-008.3
 *
 * Member Presence Registry
 *
 */



import {

 MemberPresence

}

from "./MemberPresence";





export class MemberPresenceRegistry {



 private members:

    Map<string, MemberPresence>

    = new Map();







 enter(

    member:

    MemberPresence

 ){


    this.members.set(

        member.memberId,

        member

    );


 }







 heartbeat(

    memberId:string

 ){



    const member =

      this.members.get(

        memberId

      );





    if(!member){

      throw new Error(

        "Member not found"

      );

    }





    member.lastHeartbeat =

      new Date()

      .toISOString();



 }







 updateStatus(


    memberId:string,


    status:

      MemberPresence["status"]


 ){



    const member =

      this.members.get(

        memberId

      );





    if(!member){

      throw new Error(

        "Member not found"

      );

    }





    member.status =

      status;



 }







 observeArtifact(


    memberId:string,


    artifactId:string


 ){



    const member =

      this.members.get(

        memberId

      );





    if(!member){

      throw new Error(

        "Member not found"

      );

    }





    member.status =

      "OBSERVING";





    member.observingArtifact =

      artifactId;



 }







 leave(

    memberId:string

 ){


    const member =

      this.members.get(

        memberId

      );





    if(member){


      member.status =

        "OFFLINE";


    }



 }







 list(){


    return Array.from(

      this.members.values()

    );


 }







 snapshot(){


    return {


      members:

        this.list(),



      generatedAt:

        new Date()

        .toISOString()


    };


 }



}