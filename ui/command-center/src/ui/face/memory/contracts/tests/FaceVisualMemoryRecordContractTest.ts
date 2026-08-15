import type {
    FaceVisualMemoryRecordContract
} from "../FaceVisualMemoryRecordContract";


const memory:
    FaceVisualMemoryRecordContract = {

    memoryId:
        "mysticos-face-visual-memory-test",

    source:
        "ADAPTIVE_VISUAL",

    surfaceId:
        "mysticos-face-presence",

    state:
        "NEW",

    intensity:
        0.75,

    confidence:
        0.85,

    timestamp:
        Date.now(),

    enabled:
        true,

    worldAuthority:
        "PRESERVED",

    constitutionBoundary:
        "preserved"
};


if (
    memory.source !==
    "ADAPTIVE_VISUAL"
) {
    throw new Error(
        "Face visual memory source must remain ADAPTIVE_VISUAL"
    );
}


if (
    memory.surfaceId !==
    "mysticos-face-presence"
) {
    throw new Error(
        "Face visual memory must target Face Presence"
    );
}


if (
    memory.intensity < 0 ||
    memory.intensity > 1
) {
    throw new Error(
        "Memory intensity must remain between 0 and 1"
    );
}


if (
    memory.confidence < 0 ||
    memory.confidence > 1
) {
    throw new Error(
        "Memory confidence must remain between 0 and 1"
    );
}


if (
    memory.timestamp <= 0
) {
    throw new Error(
        "Memory timestamp must be valid"
    );
}


if (
    memory.worldAuthority !==
    "PRESERVED"
) {
    throw new Error(
        "World authority must remain PRESERVED"
    );
}


if (
    memory.constitutionBoundary !==
    "preserved"
) {
    throw new Error(
        "Constitution boundary must remain preserved"
    );
}


console.log(
    "MCK-FACE-006.1 Face Visual Memory Contract Test PASS",
    memory
);
