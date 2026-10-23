export interface RealityEnvironmentRuntimeState {


    realityId:string;


    connected:boolean;


    awarenessLevel:number;


    runtimeStatus:
        | "CONNECTED"
        | "DISCONNECTED";


}
