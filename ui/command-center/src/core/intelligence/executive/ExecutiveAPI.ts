import {
 executiveService
}
from "./ExecutiveService";


import {
 insightRegistry
}
from "../insight/InsightRegistry";



class ExecutiveAPI {



 getOverview(){

  return executiveService
   .generateOverview();

 }



 getInsights(){

  return insightRegistry
   .getAll();

 }



 getSummary(){

  const overview =
   this.getOverview();


  return {


   status:
    overview.systemHealth >= 80
    ? "healthy"
    : "attention",


   overview,


   insights:
    this.getInsights()


  };


 }



}



export const executiveAPI =
 new ExecutiveAPI();