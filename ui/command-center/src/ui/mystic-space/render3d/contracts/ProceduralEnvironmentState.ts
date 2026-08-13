export type ProceduralZoneType =

    | "temple"
    | "realm"
    | "knowledge"
    | "intelligence";



export interface ProceduralEnvironmentState {


seed:number;


zones:ProceduralZoneType[];


density:number;


}


