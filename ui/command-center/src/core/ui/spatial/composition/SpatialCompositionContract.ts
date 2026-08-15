export type SpatialZoneId =
    | "reality"
    | "temple"
    | "founder"
    | "command"
    | "intelligence";

export interface SpatialPlacement {
    zone: SpatialZoneId;
    x: number;
    y: number;
    scale: number;
    depth: number;
    visible: boolean;
}

export interface SpatialViewport {
    width: number;
    height: number;
}

export interface SpatialComposition {
    viewport: SpatialViewport;
    placements: SpatialPlacement[];
}
