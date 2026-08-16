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



const MysticOSWorldComposition =
    lazy(
        () =>
            import("./MysticOSWorldComposition")
                .then(
                    module => ({
                        default:
                            module.MysticOSWorldComposition
                    })
                )
    );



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

                        <SpatialTempleShellSurface />

                    )
                }



                <MysticOSWorldComposition />


            </Suspense>


        </div>

    );

}