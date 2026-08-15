import {
    createFaceRootShellRuntime
} from "../FaceRootShellRuntimeFactory";


const runtime =
    createFaceRootShellRuntime(
        "mysticos-face-root-runtime-test"
    );


if (

    runtime.shellId !==
        "mysticos-face-root-runtime-test"

    ||

    !runtime.regions.some(
        region =>
            region.type === "IDENTITY"
    )

    ||

    !runtime.regions.some(
        region =>
            region.type === "WORLD"
    )

    ||

    !runtime.regions.some(
        region =>
            region.type === "PRESENCE"
    )

    ||

    !runtime.regions.some(
        region =>
            region.type === "STATUS"
    )

    ||

    runtime.worldSurface !==
        "LIVING_WORLD"

    ||

    runtime.constitutionBoundary !==
        "preserved"

) {

    throw new Error(
        "MCK-FACE-001.2 Runtime Test FAILED"
    );

}


console.log(
    "MCK-FACE-001.2 Runtime Test PASS",
    runtime
);
