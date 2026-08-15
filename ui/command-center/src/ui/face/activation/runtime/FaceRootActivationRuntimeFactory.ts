import type {
    FaceRootActivationContract
} from "../contracts/FaceRootActivationContract";


import {
    createFaceRootShellRuntime
} from "../../runtime/FaceRootShellRuntimeFactory";


import {
    createFaceVisualCompositionIntegrationRuntime
} from "../../composition/integration/FaceVisualCompositionIntegrationRuntimeFactory";


export function createFaceRootActivationRuntime(
    activationId: string
): FaceRootActivationContract {

    const shell =
        createFaceRootShellRuntime(
            "mysticos-face-root-runtime"
        );


    const composition =
        createFaceVisualCompositionIntegrationRuntime(
            "mysticos-face-visual-root-activation",
            shell.shellId
        );


    if (
        composition.composition.shellId !==
        shell.shellId
    ) {

        throw new Error(
            "MCK-FACE-009.1 activation rejected: root/composition shell binding mismatch"
        );

    }


    if (
        shell.worldSurface !==
        "LIVING_WORLD"
    ) {

        throw new Error(
            "MCK-FACE-009.1 activation rejected: invalid world surface"
        );

    }


    if (
        !composition.worldBound
    ) {

        throw new Error(
            "MCK-FACE-009.1 activation rejected: world is not bound"
        );

    }


    if (
        !composition.composition.worldIsPrimary
    ) {

        throw new Error(
            "MCK-FACE-009.1 activation rejected: world is not primary"
        );

    }


    if (
        shell.constitutionBoundary !==
        "preserved"
        ||
        composition.constitutionBoundary !==
        "preserved"
        ||
        composition.composition.constitutionBoundary !==
        "preserved"
    ) {

        throw new Error(
            "MCK-FACE-009.1 activation rejected: constitution boundary violated"
        );

    }


    return {

        activationId,

        shell,

        composition,

        rootBound:
            true,

        worldBound:
            true,

        worldPrimary:
            true,

        constitutionBoundary:
            "preserved"

    };

}
