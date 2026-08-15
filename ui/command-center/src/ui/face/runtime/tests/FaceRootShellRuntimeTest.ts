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
    runtime.regions.length !== 4
    ||
    !runtime.regions.includes("IDENTITY")
    ||
    !runtime.regions.includes("WORLD")
    ||
    !runtime.regions.includes("PRESENCE")
    ||
    !runtime.regions.includes("STATUS")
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
