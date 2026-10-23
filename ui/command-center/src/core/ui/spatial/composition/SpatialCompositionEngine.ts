import type {
    SpatialComposition,
    SpatialViewport,
    SpatialPlacement,
    SpatialZoneId
} from "./SpatialCompositionContract";

const DEFAULT_PLACEMENTS: SpatialPlacement[] = [
    {
        zone: "reality",
        x: 0.50,
        y: 0.50,
        scale: 1,
        depth: 0,
        visible: true
    },
    {
        zone: "temple",
        x: 0.50,
        y: 0.50,
        scale: 1,
        depth: 10,
        visible: true
    },
    {
        zone: "founder",
        x: 0.20,
        y: 0.25,
        scale: 0.8,
        depth: 20,
        visible: true
    },
    {
        zone: "command",
        x: 0.80,
        y: 0.35,
        scale: 0.8,
        depth: 30,
        visible: true
    },
    {
        zone: "intelligence",
        x: 0.75,
        y: 0.75,
        scale: 0.75,
        depth: 40,
        visible: true
    }
];

export function createSpatialComposition(
    viewport: SpatialViewport
): SpatialComposition {

    return {
        viewport,
        placements: DEFAULT_PLACEMENTS.map(
            placement => ({
                ...placement
            })
        )
    };
}

export function getSpatialPlacement(
    composition: SpatialComposition,
    zone: SpatialZoneId
): SpatialPlacement | undefined {

    return composition.placements.find(
        placement => placement.zone === zone
    );
}
