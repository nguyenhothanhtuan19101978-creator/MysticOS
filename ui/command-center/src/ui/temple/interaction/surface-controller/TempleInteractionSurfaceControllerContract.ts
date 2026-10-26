export type TempleSurfaceLifecycle =

    | "MOUNTED"
    | "IDLE"
    | "FOCUS"
    | "ACTIVE"
    | "SELECTED";



export interface TempleSurfaceState {


    surfaceId:string;


    lifecycle:
    TempleSurfaceLifecycle;


    updatedAt:number;


}
