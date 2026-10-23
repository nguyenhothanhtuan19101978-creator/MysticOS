import {
    FaceWorldSurfaceProvider
} from "../../FaceWorldSurfaceProvider";


const provider =
    new FaceWorldSurfaceProvider();


const surface =
    provider.provide(
        "mysticos-face-root-runtime-test"
    );


if (

    surface.surfaceId !==
        "mysticos-face-world"

    ||

    surface.shellId !==
        "mysticos-face-root-runtime-test"

    ||

    surface.worldSurface !==
        "LIVING_WORLD"

    ||

    surface.state !==
        "visible"

    ||

    surface.runtimeBinding !==
        "mysticos-world-composition"

    ||

    surface.constitutionBoundary !==
        "preserved"

) {

    throw new Error(
        "MCK-FACE-001.4 World Surface Test FAILED"
    );

}


console.log(
    "MCK-FACE-001.4 World Surface Test PASS",
    surface
);
