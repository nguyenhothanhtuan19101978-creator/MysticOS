// src/core/history/DecisionRecord.ts


export interface DecisionRecord {


    id:string;


    decisionId:string;


    result:string;


    confidence:number;


    success?:boolean;


    feedback?:string;


    timestamp:number;


}