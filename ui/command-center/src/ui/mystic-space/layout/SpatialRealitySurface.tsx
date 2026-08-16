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
                width: "100%",
                height: "100%",
                zIndex: 0,
                pointerEvents: "auto",
                overflow: "hidden",
                transformStyle: "preserve-3d"
            }}
        >
            <MysticTempleLivingScene />
        </div>
    );
}
