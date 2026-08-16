import {
    createSpatialComposition
} from "../../../core/ui/spatial/composition/SpatialCompositionEngine";

import {
    SpatialTempleShellSurface
} from "./SpatialTempleShellSurface";

import {
    FounderGenesisSeal
} from "../../civilization/identity/FounderGenesisSeal";

export function MysticOSSpatialCompositionRoot() {

    const composition =
        createSpatialComposition({
            width: window.innerWidth,
            height: window.innerHeight
        });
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
            <FounderGenesisSeal />
{temple?.visible && (
                <SpatialTempleShellSurface />
            )}

        </div>
    );
}
