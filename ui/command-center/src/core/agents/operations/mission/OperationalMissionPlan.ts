import type {
OperationalMissionStep
}
from "./OperationalMissionStep";


export interface OperationalMissionPlan {


id:string;


agentId:string;


goal:string;


steps:OperationalMissionStep[];


governanceRequired:boolean;


}

