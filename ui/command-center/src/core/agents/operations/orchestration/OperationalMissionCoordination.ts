export interface OperationalMissionCoordination {


missionId:string;


assignedAgents:string[];


coordinationStatus:
| "READY"
| "RUNNING"
| "COMPLETE";


}

