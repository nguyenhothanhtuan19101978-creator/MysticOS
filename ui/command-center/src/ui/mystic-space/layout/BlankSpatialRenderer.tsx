import type {
    SpatialComposition
} from "../../../core/ui/spatial/composition/SpatialCompositionContract";

interface Props {
    composition: SpatialComposition;
}

export function BlankSpatialRenderer({
    composition
}: Props) {

    return (
        <div
            data-mysticos-spatial-shell="true"
            style={{
                position: "relative",
                width: "100%",
                height: "100%",
                minHeight: "100svh",
                overflow: "hidden",
                background: "#090b16"
            }}
        >
            {composition.placements.map(
                placement => (
                    <div
                        key={placement.zone}
                        data-spatial-zone={placement.zone}
                        style={{
                            position: "absolute",
                            left: `${placement.x * 100}%`,
                            top: `${placement.y * 100}%`,
                            transform: "translate(-50%, -50%)",
                            zIndex: placement.depth,
                            width: "8px",
                            height: "8px",
                            borderRadius: "50%",
                            opacity: placement.visible ? 1 : 0
                        }}
                    />
                )
            )}
        </div>
    );
}
