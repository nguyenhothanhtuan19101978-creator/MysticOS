/**
 *
 * MCK-TEMPLE-REALITY-009
 *
 * Activity Analyzer
 *
 */



import {

 CollaborationActivity

}

from "./CollaborationActivity";



import {

 CollaborationSignal

}

from "./CollaborationSignal";







export class CollaborationActivityAnalyzer {



 analyze(

    activities:

    CollaborationActivity[]

 ){




 const signals:

 CollaborationSignal[] = [];





 const artifactShares =

 activities.filter(

   activity =>

   activity.type ===

   "ARTIFACT_SHARED"

 );







 if(

   artifactShares.length > 0

 ){



 signals.push({

    id:

    this.id(),


    type:

    "LEARNING",


    message:

    "Artifact collaboration pattern detected",



    confidence:

    0.85,



    createdAt:

    new Date()

    .toISOString()


 });


 }





 const observations =

 activities.filter(

   activity =>

   activity.type ===

   "ARTIFACT_OBSERVED"

 );






 if(

 observations.length > 3

 ){



 signals.push({

    id:

    this.id(),


    type:

    "OPPORTUNITY",


    message:

    "High interest artifact discovered",



    confidence:

    0.9,



    createdAt:

    new Date()

    .toISOString()


 });



 }





 return signals;



 }







 private id(){


 return (

 "signal-" +

 Date.now() +

 "-" +

 Math.random()

 .toString(36)

 .substring(2,7)

 );


 }


}