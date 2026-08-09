import type { SpatialWorld } from "../world/SpatialWorld";


export interface SpatialRenderContext {


    world:
        SpatialWorld;


    rendererVersion:
        string;


    timestamp:
        number;

}