import {
    createSpatialComposition
} from "../../../core/ui/spatial/composition/SpatialCompositionEngine";

import {
    SpatialRealitySurface
} from "./SpatialRealitySurface";

import {
    SpatialTempleShellSurface
} from "./SpatialTempleShellSurface";

export function MysticOSSpatialCompositionRoot() {

    const composition =
        createSpatialComposition({
            width: window.innerWidth,
            height: window.innerHeight
        });

    const reality =
        composition.placements.find(
            placement => placement.zone === "reality"
        );

    const temple =
        composition.placements.find(
            placement => placement.zone === "temple"
        );

    return (
        <div
            data-mysticos-spatial-shell="true"
            style={{
                position: "fixed",
                inset: 0,
                width: "100%",
                height: "100%",
                overflow: "hidden",
                background: "#090b16"
            }}
        >
            {reality?.visible && (
                <SpatialRealitySurface />
            )}

            {temple?.visible && (
                <SpatialTempleShellSurface />
            )}
        </div>
    );
}
