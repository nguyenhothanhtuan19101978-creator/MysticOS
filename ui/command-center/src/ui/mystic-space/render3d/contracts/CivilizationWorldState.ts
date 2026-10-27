export type CivilizationZoneType =

    | "temple"
    | "knowledge"
    | "intelligence"
    | "command";



export interface CivilizationWorldState {


worldId:string;


zones:CivilizationZoneType[];


stability:number;


evolution:number;


}

