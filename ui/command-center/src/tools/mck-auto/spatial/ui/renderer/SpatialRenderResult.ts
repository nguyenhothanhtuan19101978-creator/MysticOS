export interface SpatialRenderNode {


    id:
        string;


    type:
        string;


    position: {

        x:number;

        y:number;

        z:number;

    };


}



export interface SpatialRenderResult {


    success:
        boolean;


    nodes:
        SpatialRenderNode[];


}