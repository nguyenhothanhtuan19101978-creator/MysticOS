import {
    FaceInteractionIntegrationProvider
} from "../FaceInteractionIntegrationProvider";


const provider =
    new FaceInteractionIntegrationProvider();


const integration =
    provider.provide(
        "mysticos-face-interaction-integration-test"
    );


if (
    integration.interaction.source !== "WORLD"
) {
    throw new Error(
        "Interaction source must remain WORLD"
    );
}


if (
    integration.interaction.target !== "PRESENCE"
) {
    throw new Error(
        "Interaction target must remain PRESENCE"
    );
}


if (
    !integration.sourceBound
) {
    throw new Error(
        "Interaction source binding FAILED"
    );
}


if (
    !integration.targetBound
) {
    throw new Error(
        "Interaction target binding FAILED"
    );
}


if (
    !integration.runtimeBound
) {
    throw new Error(
        "Interaction runtime binding FAILED"
    );
}


if (
    !integration.visualCompositionBound
) {
    throw new Error(
        "Visual composition binding FAILED"
    );
}


if (
    integration.worldAuthority !==
    "PRESERVED"
) {
    throw new Error(
        "World authority was not preserved"
    );
}


if (
    integration.constitutionBoundary !==
    "preserved"
) {
    throw new Error(
        "Constitution boundary was not preserved"
    );
}


console.log(
    "MCK-FACE-003.3 Interaction Integration Test PASS",
    integration
);
