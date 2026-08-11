export type NavigatorStatus =

    | "SCANNING"
    | "PLANNING"
    | "ROUTING"
    | "EXECUTING";


export interface AutonomousNavigatorState {

    status:NavigatorStatus;

    currentRealm:string;

    targetRealm:string;

    routeConfidence:number;

}



export const CurrentNavigatorState:

AutonomousNavigatorState =

{

status:
"PLANNING",

currentRealm:
"Command Nexus",

targetRealm:
"Evolution Horizon",

routeConfidence:
94

};
