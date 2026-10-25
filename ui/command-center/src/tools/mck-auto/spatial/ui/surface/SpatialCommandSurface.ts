import type { SpatialRenderResult } 
from "../renderer/SpatialRenderResult";


export interface SpatialCommandSurface {


    id:
        string;


    name:
        string;


    render:
        SpatialRenderResult;


    active:
        boolean;

}