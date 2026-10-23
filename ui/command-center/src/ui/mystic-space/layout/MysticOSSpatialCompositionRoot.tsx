import {
    lazy,
    Suspense
} from "react";


import {
    createSpatialComposition
} from "../../../core/ui/spatial/composition/SpatialCompositionEngine";


import {
    MysticOSWorldComposition
} from "./MysticOSWorldComposition";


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


    const templeVisible =
        composition.placements.some(
            placement =>
                placement.zone === "temple" &&
                placement.visible
        );


    return (

        <div
            data-mysticos-spatial-shell="true"

            style={{
                position: "fixed",

                inset: 0,

                width: "100vw",
                height: "100vh",

                overflow: "hidden",

                background: "#090b16"
            }}
        >

            <MysticOSWorldComposition
                realityEnabled={true}
                atmosphere={true}
            >

                <Suspense fallback={null}>

                    {
                        templeVisible && (

                            <TempleRealSurfaceActivation
                                surfaceId="temple-shell"
                            >

                                <SpatialTempleShellSurface />

                            </TempleRealSurfaceActivation>

                        )
                    }

                </Suspense>

            </MysticOSWorldComposition>

        </div>

    );

}