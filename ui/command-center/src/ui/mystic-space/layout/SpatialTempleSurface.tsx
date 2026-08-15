import {
    TempleDashboard
} from "../../temple";

export function SpatialTempleSurface() {
    return (
        <div
            data-spatial-surface="temple"
            style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                transform: "translate(-50%, -50%)",
                zIndex: 10,
                width: "min(720px, 80vw)",
                maxHeight: "80vh",
                overflow: "auto"
            }}
        >
            <TempleDashboard />
        </div>
    );
}
