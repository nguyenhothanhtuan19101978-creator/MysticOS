export interface FaceExperienceVisualResponseContract {

    responseId: string;

    experienceId: string;

    interactionId: string;

    source: "WORLD";

    target: "PRESENCE";

    trigger: "OBSERVE";

    response: "RESONATE";

    intensity: number;

    enabled: boolean;

    worldAuthority: "PRESERVED";

    constitutionBoundary: "preserved";
}
