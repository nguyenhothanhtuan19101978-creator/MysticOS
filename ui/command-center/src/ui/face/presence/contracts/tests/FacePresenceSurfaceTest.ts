import {
    FacePresenceSurfaceProvider
} from "../../FacePresenceSurfaceProvider";


const provider =
    new FacePresenceSurfaceProvider();


const presence =
    provider.provide(

        "mysticos-face-root-runtime-test",

        "mysticos-presence-test",

        "OBSERVING",

        0.75

    );


if (

    presence.surfaceId !==
        "mysticos-face-presence"

    ||

    presence.shellId !==
        "mysticos-face-root-runtime-test"

    ||

    presence.presenceId !==
        "mysticos-presence-test"

    ||

    presence.state !==
        "OBSERVING"

    ||

    presence.visible !==
        true

    ||

    presence.intensity !==
        0.75

    ||

    presence.source !==
        "MYSTICOS_PRESENCE_BRIDGE"

    ||

    presence.constitutionBoundary !==
        "preserved"

) {

    throw new Error(
        "MCK-FACE-001.5 FacePresenceSurfaceTest FAILED"
    );

}


console.log(
    "MCK-FACE-001.5 Presence Surface Test PASS",
    presence
);
