import {
    createFaceStatusSurface
} from "../../FaceStatusSurfaceProvider";


const surface =
    createFaceStatusSurface(
        "mysticos-face-root-runtime-test",
        "SYSTEM READY",
        "READY"
    );


if (
    surface.surfaceId !==
    "mysticos-face-status"
) {
    throw new Error(
        "Invalid status surface id"
    );
}


if (
    surface.shellId !==
    "mysticos-face-root-runtime-test"
) {
    throw new Error(
        "Invalid shell binding"
    );
}


if (
    surface.state !==
    "READY"
) {
    throw new Error(
        "Invalid status state"
    );
}


if (
    surface.visible !==
    true
) {
    throw new Error(
        "Status surface must be visible"
    );
}


if (
    surface.constitutionBoundary !==
    "preserved"
) {
    throw new Error(
        "Constitution boundary violated"
    );
}


console.log(
    "MCK-FACE-001.6 Status Surface Test PASS",
    surface
);
