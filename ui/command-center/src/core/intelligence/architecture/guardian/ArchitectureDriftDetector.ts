/**
 * MCK-ARCHITECTURE-GUARDIAN-003.1
 *
 * Architecture Drift Detector
 *
 * Baseline Intelligence
 *
 * Responsibilities:
 *
 * - Compare architecture snapshots
 * - Detect domain evolution
 * - Detect file evolution
 * - Ignore first scan noise
 *
 */


import {

  ArchitectureMemorySnapshot

}
from "./ArchitectureMemorySnapshotStore";





export interface ArchitectureDriftReport {



  baseline:boolean;



  addedDomains:
    Record<string,number>;



  reducedDomains:
    Record<string,number>;



  domainChanges:
    Record<

      string,

      {

        previous:number;

        current:number;

        delta:number;

      }

    >;



  addedFiles:
    string[];



  removedFiles:
    string[];



  health:

    | "STABLE"

    | "CHANGED"

    | "SIGNIFICANT";



}







export class ArchitectureDriftDetector {





 compare(


    previous:
      ArchitectureMemorySnapshot,


    current:
      ArchitectureMemorySnapshot



 ):

 ArchitectureDriftReport {






/*
 *
 * BASELINE DETECTION
 *
 */



 const isBaseline =


    !previous.files

    ||

    previous.files.length === 0;








/*
 *
 * DOMAIN ANALYSIS
 *
 */



 const addedDomains:
   Record<string,number>
   =
   {};



 const reducedDomains:
   Record<string,number>
   =
   {};



 const domainChanges:
   Record<

     string,

     {

       previous:number;

       current:number;

       delta:number;

     }

   >
   =
   {};






 const allDomains =


 new Set([


    ...Object.keys(

      previous.domains

    ),


    ...Object.keys(

      current.domains

    )


 ]);







 for(

   const domain

   of allDomains

 ){



    const before =

      previous.domains[domain]

      ??

      0;




    const after =

      current.domains[domain]

      ??

      0;




    const delta =

      after - before;






    domainChanges[domain] = {


      previous:

        before,


      current:

        after,


      delta



    };






    if(delta > 0){


      addedDomains[domain]

        =

      delta;


    }






    if(delta < 0){


      reducedDomains[domain]

        =

      Math.abs(delta);


    }



 }








/*
 *
 * FILE EVOLUTION
 *
 */



 const previousFiles =


 new Set(

    previous.files ?? []

 );





 const currentFiles =


 new Set(

    current.files ?? []

 );








 let addedFiles:string[] = [];

 let removedFiles:string[] = [];





 /*
  *
  * FIRST SCAN
  *
  */



 if(!isBaseline){



   addedFiles =


    [

      ...currentFiles


    ]

    .filter(


      file =>

      !previousFiles.has(file)


    );







   removedFiles =


    [

      ...previousFiles


    ]

    .filter(


      file =>

      !currentFiles.has(file)


    );



 }








/*
 *
 * HEALTH
 *
 */



 let health:

 ArchitectureDriftReport["health"];





 const domainMovement =


 Object.values(

    domainChanges


 )

 .reduce(


   (

     total,

     item


   ) =>


      total

      +

      Math.abs(

        item.delta

      ),


    0


 );







 const fileMovement =


 addedFiles.length

 +

 removedFiles.length;






 const totalMovement =


 domainMovement

 +

 fileMovement;








 if(isBaseline){


    health =

      "STABLE";


 }

 else if(

    totalMovement === 0

 ){


    health =

      "STABLE";



 }

 else if(

    totalMovement < 20

 ){


    health =

      "CHANGED";



 }

 else {



    health =

      "SIGNIFICANT";



 }









 return {



    baseline:


      isBaseline,



    addedDomains,



    reducedDomains,



    domainChanges,



    addedFiles,



    removedFiles,



    health



 };



 }



}