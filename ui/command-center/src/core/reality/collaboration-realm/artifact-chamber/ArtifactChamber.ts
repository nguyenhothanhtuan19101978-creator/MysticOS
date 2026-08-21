/**
 * MCK-TEMPLE-REALITY-008.2
 *
 * Artifact Chamber Core
 *
 */


import {

 ArtifactAccessPolicy

}
from "./ArtifactAccessPolicy";


import {

 ArtifactLifecycle

}
from "./ArtifactLifecycle";


import {

 ArtifactVersion

}
from "./ArtifactVersion";





export interface ChamberArtifact {


    id:string;


    name:string;


    path:string;


    owner:string;


    purpose:string;


    lifecycle:

      ArtifactLifecycle;



    policy:

      ArtifactAccessPolicy;



    versions:

      ArtifactVersion[];



    observations:

      string[];



    createdAt:string;



}







export class ArtifactChamber {



 private artifacts:

    ChamberArtifact[] = [];






 deposit(


    artifact:

    ChamberArtifact


 ){


    this.artifacts.push(

      artifact

    );


 }







 observe(


    artifactId:string,


    observer:string


 ){



    const artifact =


      this.artifacts.find(


        item =>

        item.id === artifactId


      );





    if(!artifact){


      throw new Error(

        "Artifact not found"

      );


    }





    artifact.lifecycle =

      "OBSERVED";




    artifact.observations.push(

      observer

    );



 }





 share(


    artifactId:string,


    member:string


 ){



    const artifact =


      this.artifacts.find(


        item =>

        item.id === artifactId


      );





    if(!artifact){


      throw new Error(

        "Artifact not found"

      );


    }






    if(

      !artifact.policy.viewers.includes(

        member

      )

    ){



      artifact.policy.viewers.push(

        member

      );


    }






    artifact.lifecycle =

      "SHARED";



 }






 approve(

    artifactId:string


 ){



    const artifact =


      this.artifacts.find(


        item =>

        item.id === artifactId


      );






    if(!artifact){


      throw new Error(

        "Artifact not found"

      );


    }






    artifact.lifecycle =

      "APPROVED";



 }







 getArtifacts(){


    return this.artifacts;


 }






 snapshot(){



    return {


      artifacts:

        this.artifacts,


      generatedAt:

        new Date()

        .toISOString()



    };


 }



}