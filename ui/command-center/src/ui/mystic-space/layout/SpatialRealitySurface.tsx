import {
    MysticTempleLivingScene
} from "../living-scene";

export function SpatialRealitySurface() {
    return (
        <div
            data-spatial-surface="reality"
            style={{
                position: "absolute",
                inset: 0,
                zIndex: 0,
                pointerEvents: "none",
                overflow: "hidden"
            }}
        >
            <MysticTempleLivingScene />
        </div>
    );
}

