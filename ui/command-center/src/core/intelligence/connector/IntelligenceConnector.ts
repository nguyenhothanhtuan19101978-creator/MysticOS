import {
 executiveAPI
}
from "../executive/ExecutiveAPI";


import type {
 IntelligenceState
}
from "./IntelligenceState";



class IntelligenceConnector {


 private state:
 IntelligenceState = {


  overview:null,


  insights:[],


  updatedAt:0


 };



 refresh(){

  this.state = {


   overview:
    executiveAPI.getOverview(),


   insights:
    executiveAPI.getInsights(),


   updatedAt:
    Date.now()


  };


  return this.state;

 }



 getState(){

  return this.state;

 }



}



export const intelligenceConnector =
 new IntelligenceConnector();