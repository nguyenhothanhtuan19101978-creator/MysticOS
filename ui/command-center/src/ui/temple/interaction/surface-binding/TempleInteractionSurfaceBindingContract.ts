export type TempleBoundSurface =

    | "TEMPLE"
    | "FOUNDER"
    | "INTELLIGENCE"
    | "GOVERNANCE";



export interface TempleSurfaceBinding {


    surface:

    TempleBoundSurface;


    enabled:boolean;


    bindingKey:string;


}
