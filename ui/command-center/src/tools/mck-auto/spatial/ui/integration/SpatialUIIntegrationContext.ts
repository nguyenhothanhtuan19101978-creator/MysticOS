import type { SpatialCommandSurface }
from "../surface/SpatialCommandSurface";


export interface SpatialUIIntegrationContext {


    surface:
        SpatialCommandSurface;


    intelligenceState:
        string;


    timestamp:
        number;

}