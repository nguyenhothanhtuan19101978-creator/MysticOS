/**
 *
 * MCK-TEMPLE-REALITY-009
 *
 * Living Collaboration Intelligence
 *
 */



import {

 CollaborationActivity

}

from "./CollaborationActivity";


import {

 CollaborationActivityAnalyzer

}

from "./CollaborationActivityAnalyzer";






export class CollaborationIntelligenceEngine {



 private analyzer:

 CollaborationActivityAnalyzer;



 constructor(){


   this.analyzer =

   new CollaborationActivityAnalyzer();


 }







 process(

   activities:

   CollaborationActivity[]

 ){



   return this.analyzer.analyze(

      activities

   );



 }






 snapshot(){


   return {


     engine:

     "Living Collaboration Intelligence",



     status:

     "ACTIVE",



     generatedAt:

     new Date()

     .toISOString()


   };


 }



}