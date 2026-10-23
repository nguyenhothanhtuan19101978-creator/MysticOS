export type ArchitectureChangeType =
    | "layer-change"
    | "dependency-change"
    | "baseline-change"
    | "structure-change";


export interface ArchitectureChangeSignal {


    id:string;


    type:ArchitectureChangeType;


    source:string;


    description:string;


    affectedFiles:string[];


    affectedLayers:string[];


    timestamp:number;

}
