import type {
    FaceInteractionExperienceContract
} from "../FaceInteractionExperienceContract";


const experience:
    FaceInteractionExperienceContract =
{

    experienceId:
        "mysticos-face-interaction-experience-test",

    interactionId:
        "mysticos-face-interaction-runtime",

    source:
        "WORLD",

    target:
        "PRESENCE",

    trigger:
        "OBSERVE",

    response:
        "RESONATE",

    intensity:
        0.75,

    enabled:
        true,

    worldAuthority:
        "PRESERVED",

    constitutionBoundary:
        "preserved"

};


if (
    experience.source !==
    "WORLD"
) {
    throw new Error(
        "Experience source must remain WORLD"
    );
}


if (
    experience.target !==
    "PRESENCE"
) {
    throw new Error(
        "Experience target must remain PRESENCE"
    );
}


if (
    experience.trigger !==
    "OBSERVE"
) {
    throw new Error(
        "Experience trigger must remain OBSERVE"
    );
}


if (
    experience.response !==
    "RESONATE"
) {
    throw new Error(
        "Experience response must remain RESONATE"
    );
}


if (
    experience.intensity < 0 ||
    experience.intensity > 1
) {
    throw new Error(
        "Experience intensity must remain between 0 and 1"
    );
}


if (
    experience.enabled !==
    true
) {
    throw new Error(
        "Experience must be enabled"
    );
}


if (
    experience.worldAuthority !==
    "PRESERVED"
) {
    throw new Error(
        "World authority must remain PRESERVED"
    );
}


if (
    experience.constitutionBoundary !==
    "preserved"
) {
    throw new Error(
        "Constitution boundary must remain preserved"
    );
}


console.log(
    "MCK-FACE-004.1 Interaction Experience Contract Test PASS",
    experience
);
