import {
 insightRegistry
}
from "../insight/InsightRegistry";


import type {
 IntelligenceOverview
}
from "./IntelligenceOverview";



class ExecutiveService {



 generateOverview()
 : IntelligenceOverview {


  const insights =
   insightRegistry.getAll();



  const risks =
   insights.filter(

    item =>
    item.type === "risk"

   );


  const opportunities =
   insights.filter(

    item =>
    item.type === "opportunity"

   );



  return {


   systemHealth:
    95,


   intelligenceScore:
    Math.min(
     100,
     insights.length * 10
    ),


   activeRisks:
    risks.length,


   opportunities:
    opportunities.length,


   insights:
    insights.length,


   generatedAt:
    Date.now()


  };


 }



}



export const executiveService =
 new ExecutiveService();