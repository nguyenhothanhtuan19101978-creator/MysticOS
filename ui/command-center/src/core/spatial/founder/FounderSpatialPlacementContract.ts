export interface FounderSpatialPlacement {

    id:string;

    position?:{
        x:number;
        y:number;
        z:number;
    };
}


export type FounderSpatialPlacementContract =
    FounderSpatialPlacement &
    {
        id:string;
    };
