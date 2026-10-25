import type {
    FaceExperienceVisualResponseContract
} from "./contracts/FaceExperienceVisualResponseContract";

export class FaceExperienceVisualResponseProvider {

    provide(
        responseId: string,
        experienceId: string,
        interactionId: string,
        intensity: number
    ): FaceExperienceVisualResponseContract {

        return {

            responseId,

            experienceId,

            interactionId,

            source:
                "WORLD",

            target:
                "PRESENCE",

            trigger:
                "OBSERVE",

            response:
                "RESONATE",

            intensity,

            enabled:
                true,

            worldAuthority:
                "PRESERVED",

            constitutionBoundary:
                "preserved"
        };
    }
}
