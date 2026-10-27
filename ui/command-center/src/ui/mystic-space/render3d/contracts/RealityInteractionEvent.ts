export type RealityInteractionType =

    | "hover"
    | "select"
    | "focus";



export interface RealityInteractionEvent {


entityId:string;


type:RealityInteractionType;


timestamp:number;


}

