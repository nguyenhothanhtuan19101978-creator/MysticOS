export interface SpatialUIOptimizationState {


    status:
        "ANALYZING"
        | "OPTIMIZED"
        | "DEGRADED";


    renderQuality:
        number;


    resourceUsage:
        number;


    timestamp:
        number;

}