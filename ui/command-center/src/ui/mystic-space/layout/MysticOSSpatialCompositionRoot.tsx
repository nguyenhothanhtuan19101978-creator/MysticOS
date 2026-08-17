import {
    lazy,
    Suspense
} from "react";


import {
    createSpatialComposition
} from "../../../core/ui/spatial/composition/SpatialCompositionEngine";





const SpatialTempleShellSurface =
    lazy(
        () =>
            import("./SpatialTempleShellSurface")
                .then(
                    module => ({
                        default:
                            module.SpatialTempleShellSurface
                    })
                )
    );



import {
    TempleRealSurfaceActivation
} from "../../temple/interaction/real-surface/TempleRealSurfaceActivation";

export function MysticOSSpatialCompositionRoot() {

    const composition =
        createSpatialComposition({
            width: window.innerWidth,
            height: window.innerHeight
        });


    const temple =
        composition.placements.find(
            placement =>
                placement.zone === "temple"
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


            


            <Suspense fallback={null}>

                {
                    temple?.visible && (
                        <TempleRealSurfaceActivation
    surfaceId="temple-shell"
>
    <SpatialTempleShellSurface />
</TempleRealSurfaceActivation>
                    )
                }

            </Suspense>


        </div>

    );
}
