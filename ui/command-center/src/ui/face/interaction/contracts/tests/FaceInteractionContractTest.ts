import type {
    FaceInteractionContract
} from "../FaceInteractionContract";


const interaction:
    FaceInteractionContract = {

    interactionId:
        "mysticos-face-interaction-test",

    source:
        "WORLD",

    target:
        "PRESENCE",

    type:
        "OBSERVE",

    enabled:
        true,

    propagation:
        "FACE",

    worldAuthority:
        "PRESERVED",

    constitutionBoundary:
        "preserved"

};


if (
    interaction.interactionId !==
    "mysticos-face-interaction-test"
) {
    throw new Error(
        "Invalid interactionId"
    );
}


if (
    interaction.source !==
    "WORLD"
) {
    throw new Error(
        "Invalid interaction source"
    );
}


if (
    interaction.target !==
    "PRESENCE"
) {
    throw new Error(
        "Invalid interaction target"
    );
}


if (
    interaction.type !==
    "OBSERVE"
) {
    throw new Error(
        "Invalid interaction type"
    );
}


if (!interaction.enabled) {
    throw new Error(
        "Interaction must be enabled"
    );
}


if (
    interaction.worldAuthority !==
    "PRESERVED"
) {
    throw new Error(
        "World authority boundary violated"
    );
}


if (
    interaction.constitutionBoundary !==
    "preserved"
) {
    throw new Error(
        "Constitution boundary violated"
    );
}


console.log(
    "MCK-FACE-003.1 Interaction Contract Test PASS",
    interaction
);
