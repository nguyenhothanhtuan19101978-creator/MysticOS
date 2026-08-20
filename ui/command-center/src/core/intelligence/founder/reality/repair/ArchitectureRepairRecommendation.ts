import type { ArchitectureRepairAction } from "./ArchitectureRepairAction";



export interface ArchitectureRepairRecommendation {


    issueId:string;


    diagnosis:string;


    confidence:number;


    actions:
        ArchitectureRepairAction[];


    generatedAt:number;

}