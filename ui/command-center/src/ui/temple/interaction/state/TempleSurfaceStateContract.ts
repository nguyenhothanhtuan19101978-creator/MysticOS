export type TempleInteractionState =
    | "IDLE"
    | "FOCUS"
    | "ACTIVE"
    | "SELECTED";


export interface TempleSurfaceState {

    surfaceId:string;

    state:TempleInteractionState;

}
