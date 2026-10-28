export type RealityAtmosphereMood =

    | "calm"
    | "awaken"
    | "intelligence"
    | "civilization";



export interface RealityAtmosphereState {

    mood:RealityAtmosphereMood;

    intensity:number;

    energy:number;

}
