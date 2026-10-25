import type {
    FaceInteractionContract
} from "../contracts/FaceInteractionContract";


import type {
    FaceInteractionIntegrationContract
} from "./contracts/FaceInteractionIntegrationContract";


import {
    createFaceInteractionRuntime
} from "../runtime/FaceInteractionRuntimeFactory";


export class FaceInteractionIntegrationProvider {

    provide(
        integrationId: string
    ): FaceInteractionIntegrationContract {

        const interaction:
            FaceInteractionContract =
            createFaceInteractionRuntime(
                "mysticos-face-interaction-runtime"
            );

        return {

            integrationId,

            interaction,

            sourceBound:
                interaction.source === "WORLD",

            targetBound:
                interaction.target === "PRESENCE",

            runtimeBound:
                interaction.enabled === true,

            visualCompositionBound:
                interaction.propagation === "FACE",

            worldAuthority:
                "PRESERVED",

            constitutionBoundary:
                "preserved"

        };

    }

}
