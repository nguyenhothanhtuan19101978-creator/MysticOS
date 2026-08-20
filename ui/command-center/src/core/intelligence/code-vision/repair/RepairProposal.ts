import type {
  RepairEvidence
} from "./RepairEvidence";


import {
  RepairStrategy
} from "./RepairStrategy";


export type RepairStrategyType =
  typeof RepairStrategy[keyof typeof RepairStrategy];


export type RepairRiskLevel =
  | "LOW"
  | "MEDIUM"
  | "HIGH"
  | "CRITICAL";


export type RepairImpactLevel =
  | "LOW"
  | "MEDIUM"
  | "HIGH"
  | "CRITICAL";


export interface RepairConfidence {

  score:number;

  level:RepairRiskLevel;

}



export interface RepairProposal {


  id:string;


  description?:string;


  targetFile?:string;


  operation?:string;


  issue?:string;


  strategy:RepairStrategyType;


  severity?:RepairRiskLevel;


  summary:string;


  evidence:RepairEvidence[];


  confidence?:RepairConfidence;


  riskScore?:number;


  impactLevel?:RepairImpactLevel;


  approved:boolean;

}
