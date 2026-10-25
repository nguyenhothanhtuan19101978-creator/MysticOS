export interface SpatialAdaptiveState {


    mode:
        "STATIC"
        | "ADAPTIVE"
        | "OPTIMIZED";


    activeNodes:
        number;


    quality:
        number;


    timestamp:
        number;

}