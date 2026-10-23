export type ArchitectureRealitySeverity =
    | "INFO"
    | "WARNING"
    | "CRITICAL";


export type ArchitectureRealityCategory =
    | "UI_RENDER"
    | "LAYOUT"
    | "RUNTIME"
    | "ARCHITECTURE";


export interface ArchitectureRealitySignal {


    id:string;


    category:
        ArchitectureRealityCategory;


    severity:
        ArchitectureRealitySeverity;


    component:string;


    message:string;


    recommendation:string;


    timestamp:number;
}