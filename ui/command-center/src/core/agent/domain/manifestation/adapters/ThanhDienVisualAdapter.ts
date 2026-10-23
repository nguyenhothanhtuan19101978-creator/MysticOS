/**
 * MCK-VISUAL-IDENTITY-001
 *
 * Thanh Dien Visual Adapter
 *
 * Responsibility:
 * Exposes manifestation state
 * for visual consumers.
 *
 * Governance:
 * - Adapter only
 * - No UI logic
 * - No identity mutation
 */


import type {
    ThanhDienManifestationRuntime
} from "../ThanhDienManifestationRuntime";


export interface ThanhDienVisualState {

    readonly identityId: string;

    readonly manifestationName: string;

    readonly state: string;

}


export class ThanhDienVisualAdapter {


    private readonly runtime:
        ThanhDienManifestationRuntime;


    constructor(
        runtime:
            ThanhDienManifestationRuntime
    ) {

        this.runtime = runtime;
    }


    getVisualState():
        ThanhDienVisualState {

        const profile =
            this.runtime.getProfile();


        return {

            identityId:
                profile.manifestation.identityId,

            manifestationName:
                profile.manifestation.manifestationName,

            state:
                this.runtime.getCurrentState()
        };
    }

}
