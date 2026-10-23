/**
 * MCK-VISUAL-IDENTITY-001
 *
 * Thanh Dien Manifestation Runtime
 *
 * Responsibility:
 * Maintains current manifestation state.
 *
 * Governance:
 * - State management only
 * - No rendering logic
 * - No identity mutation
 */


import type {
    ThanhDienManifestationProfile
} from "./ThanhDienManifestationProfile";


export class ThanhDienManifestationRuntime {


    private readonly profile:
        ThanhDienManifestationProfile;


    private currentState:
        string;


    constructor(
        profile:
            ThanhDienManifestationProfile
    ) {

        this.profile = profile;

        this.currentState =
            profile.preferredState;
    }


    getCurrentState():
        string {

        return this.currentState;
    }


    updateState(
        state: string
    ):
        void {

        this.currentState = state;
    }


    getProfile():
        ThanhDienManifestationProfile {

        return this.profile;
    }

}
