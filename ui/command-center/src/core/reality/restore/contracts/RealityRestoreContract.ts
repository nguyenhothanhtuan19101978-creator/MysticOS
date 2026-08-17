export type RealityRestoreState =

"READY"
|
"LOST"
|
"RESTORING"
|
"RESTORED"
|
"FAILED";


export interface RealityRestoreSnapshot {


state:RealityRestoreState;


timestamp:string;


sceneRecovered:boolean;


}

