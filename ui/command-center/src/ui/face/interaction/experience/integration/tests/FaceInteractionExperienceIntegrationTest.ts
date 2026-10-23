import {
    FaceExperienceVisualResponseProvider
} from "../FaceExperienceVisualResponseProvider";

const provider =
    new FaceExperienceVisualResponseProvider();

const response =
    provider.provide(
        "mysticos-face-experience-response-test",
        "mysticos-face-interaction-experience-test",
        "mysticos-face-interaction-runtime",
        0.75
    );

if (response.source !== "WORLD") {
    throw new Error(
        "Experience response source must remain WORLD"
    );
}

if (response.target !== "PRESENCE") {
    throw new Error(
        "Experience response target must remain PRESENCE"
    );
}

if (response.trigger !== "OBSERVE") {
    throw new Error(
        "Experience response trigger must remain OBSERVE"
    );
}

if (response.response !== "RESONATE") {
    throw new Error(
        "Experience response must remain RESONATE"
    );
}

if (response.worldAuthority !== "PRESERVED") {
    throw new Error(
        "World authority must remain PRESERVED"
    );
}

if (response.constitutionBoundary !== "preserved") {
    throw new Error(
        "Constitution boundary must remain preserved"
    );
}

console.log(
    "MCK-FACE-004.3 Interaction Experience Integration Test PASS",
    response
);
