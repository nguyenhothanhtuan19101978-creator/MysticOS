import {
    createFaceInteractionExperienceRuntime
} from "../FaceInteractionExperienceRuntimeFactory";


const runtime =
    createFaceInteractionExperienceRuntime(
        "mysticos-face-interaction-experience-runtime-test"
    );


if (
    runtime.experienceId !==
    "mysticos-face-interaction-experience-runtime-test"
) {
    throw new Error(
        "Experience runtime identity mismatch"
    );
}


if (
    runtime.interactionId !==
    "mysticos-face-interaction-runtime"
) {
    throw new Error(
        "Experience runtime interaction binding mismatch"
    );
}


if (
    runtime.source !==
    "WORLD"
) {
    throw new Error(
        "Experience runtime source must remain WORLD"
    );
}


if (
    runtime.target !==
    "PRESENCE"
) {
    throw new Error(
        "Experience runtime target must remain PRESENCE"
    );
}


if (
    runtime.trigger !==
    "OBSERVE"
) {
    throw new Error(
        "Experience runtime trigger must remain OBSERVE"
    );
}


if (
    runtime.response !==
    "RESONATE"
) {
    throw new Error(
        "Experience runtime response must remain RESONATE"
    );
}


if (
    runtime.intensity < 0 ||
    runtime.intensity > 1
) {
    throw new Error(
        "Experience runtime intensity must remain between 0 and 1"
    );
}


if (
    runtime.enabled !==
    true
) {
    throw new Error(
        "Experience runtime must be enabled"
    );
}


if (
    runtime.worldAuthority !==
    "PRESERVED"
) {
    throw new Error(
        "Experience runtime world authority must remain PRESERVED"
    );
}


if (
    runtime.constitutionBoundary !==
    "preserved"
) {
    throw new Error(
        "Experience runtime constitution boundary must remain preserved"
    );
}


console.log(
    "MCK-FACE-004.2 Interaction Experience Runtime Test PASS",
    runtime
);
