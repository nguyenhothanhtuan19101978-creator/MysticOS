export interface RealityEnvironmentWorldContext {


    realityId:string;


    worldId:string;


    awarenessLevel:number;


    bound:boolean;


    bindingStatus:
        | "BOUND"
        | "UNBOUND";


}
