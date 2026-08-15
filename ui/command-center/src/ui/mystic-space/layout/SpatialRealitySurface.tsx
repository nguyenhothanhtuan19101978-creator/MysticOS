import {
    MysticTempleLivingScene
} from "../living-scene";

export function SpatialRealitySurface() {
    return (
        <div
            data-spatial-surface="reality"
            style={{
                position: "absolute",
                inset: 0
            }}
        >
            <MysticTempleLivingScene />
        </div>
    );
}
