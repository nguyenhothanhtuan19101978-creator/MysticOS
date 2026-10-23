import {
    FaceIdentitySurfaceProvider
}
from "../../FaceIdentitySurfaceProvider";
const provider =
    new FaceIdentitySurfaceProvider();

const identity =
    provider.provide(
        "mysticos-face-root-runtime-test"
    );

if (
    identity.surfaceId !==
        "mysticos-face-identity"
    ||
    identity.shellId !==
        "mysticos-face-root-runtime-test"
    ||
    identity.title !==
        "MysticOS"
    ||
    identity.state !==
        "visible"
    ||
    identity.constitutionBoundary !==
        "preserved"
) {
    throw new Error(
        "MCK-FACE-001.3 Identity Surface Test FAILED"
    );
}

console.log(
    "MCK-FACE-001.3 Identity Surface Test PASS",
    identity
);
