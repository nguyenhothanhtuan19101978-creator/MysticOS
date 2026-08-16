export type TempleInteractionSurface =

    | "FOUNDER"
    | "TEMPLE"
    | "INTELLIGENCE"
    | "GOVERNANCE"
    | "COMMAND";



export interface TempleSurfacePriority {


    surface:
    TempleInteractionSurface;


    priority:number;


    active:boolean;


}
