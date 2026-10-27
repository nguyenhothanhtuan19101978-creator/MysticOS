import {
    lazy,
    Suspense
} from "react";


const MysticReality3DRenderer =
    lazy(
        () =>
            import(
                "../render3d/components/MysticReality3DRenderer"
            )
            .then(module => ({
                default:
                    module.MysticReality3DRenderer
            }))
    );


const MysticLivingReality3DScene =
    lazy(
        () =>
            import(
                "../render3d/scene/MysticLivingReality3DScene"
            )
            .then(module => ({
                default:
                    module.MysticLivingReality3DScene
            }))
    );


export function Reality3DLazySurface() {

    return (

        <div
            data-reality-3d-surface="true"

            data-mystic-reality-surface="true"

            style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                pointerEvents: "none",
                overflow: "hidden",
            }}
        >

            <Suspense
                fallback={null}
            >

                <MysticReality3DRenderer>

                    <MysticLivingReality3DScene />

                </MysticReality3DRenderer>

            </Suspense>

        </div>

    );

}