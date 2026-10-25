import {
    lazy,
    Suspense
} from "react";


const CommandCenterLiveSurfaceMount =
    lazy(async () => {

        const module =
            await import(
                "../reality/mount/CommandCenterLiveSurfaceMount"
            );

        return {
            default:
                module.CommandCenterLiveSurfaceMount
        };

    });


export function CommandCenterLazySurface(){

    return (

        <Suspense
            fallback={null}
        >

            <CommandCenterLiveSurfaceMount />

        </Suspense>

    );

}