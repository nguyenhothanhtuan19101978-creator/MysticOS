export type SimulationStatus =
    | "PASSED"
    | "FAILED"
    | "REQUIRES_APPROVAL";


export interface ArchitectureRepairSimulation {


    repairId:string;


    target:string;


    status:
        SimulationStatus;


    riskScore:number;


    expectedImprovement:number;


    impact:string;


    createdAt:number;

}