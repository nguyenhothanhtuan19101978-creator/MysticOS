/**
 * MCK-VISUAL-IDENTITY-001
 *
 * Thanh Dien Manifestation Profile
 *
 * Responsibility:
 * Defines a concrete visual identity profile.
 *
 * Governance:
 * - Configuration only
 * - No rendering logic
 * - No behavior mutation
 */

import type {
    ThanhDienManifestationContract
} from "./ThanhDienManifestationContract";


export interface ThanhDienManifestationProfile {

    /**
     * Profile identifier.
     */
    readonly profileId: string;


    /**
     * Manifestation contract source.
     */
    readonly manifestation:
        ThanhDienManifestationContract;


    /**
     * Visual style tags.
     */
    readonly styleTags:
        readonly string[];


    /**
     * Preferred display state.
     */
    readonly preferredState: string;

}
