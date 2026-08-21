/**
 * MCK-TEMPLE-REALITY-008.1
 *
 * Collaborative Realm Core
 *
 */


import {

 RealmMember

}
from "./RealmMember";



import {

 RealmArtifact

}
from "./RealmArtifact";



import {

 RealmEvent

}
from "./RealmEvent";


import {
 createRealmId
}
from "./RealmIdentity";


export class CollaborativeRealm {



 private members:
    RealmMember[] = [];



 private artifacts:
    RealmArtifact[] = [];



 private events:
    RealmEvent[] = [];






 join(

    member:RealmMember

 ){



    this.members.push(

        member

    );




    this.events.push({

    id:

      createRealmId("event"),


    type:

      "MEMBER_JOINED",


        actor:

          member.id,


        payload:

          member,


        timestamp:

          new Date()
          .toISOString()

    });



 }




 depositArtifact(

    artifact:
      RealmArtifact

 ){


    this.artifacts.push(

        artifact

    );



    this.events.push({

        id:
createRealmId("event"),

        type:

          "ARTIFACT_CREATED",


        actor:

          artifact.owner,


        payload:

          artifact,


        timestamp:

          new Date()
          .toISOString()


    });


 }




 getMembers(){


    return this.members;


 }




 getArtifacts(){


    return this.artifacts;


 }




 getEvents(){


    return this.events;


 }




 snapshot(){


    return {


        members:

          this.members,


        artifacts:

          this.artifacts,


        events:

          this.events,


        generatedAt:

          new Date()
          .toISOString()


    };


 }




}