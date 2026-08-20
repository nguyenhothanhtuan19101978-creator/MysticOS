export interface ArchitectRecommendation {

  shouldAutomate:
    boolean;

  recommendation:
    string;

}



export class ArchitectRecommendationEngine {


 analyzePattern(
  repeatedCount:
   number,

  process:
   string,

 ):
 ArchitectRecommendation {


  if(repeatedCount >= 3)
  {

   return {

    shouldAutomate:true,

    recommendation:
      `Create automation guard for ${process}`,

   };

  }


  return {

   shouldAutomate:false,

   recommendation:
    "Continue observation",

  };


 }

}