import type {
 Insight
} from "../query/Insight";


import {
 insightAnalyzer
}
from "./InsightAnalyzer";


import {
 insightRegistry
}
from "./InsightRegistry";



class InsightEngine {



 analyze(
  insight: Insight
 ){


  const results =
   insightAnalyzer.analyze(
    insight
   );



  results.forEach(
   result => {

    insightRegistry.register(
     result
    );

   }
  );



  return results;

 }



 getInsights(){

  return insightRegistry.getAll();

 }



}



export const insightEngine =
 new InsightEngine();