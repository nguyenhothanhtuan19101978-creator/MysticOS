/**
 * MCK-VISUAL-IDENTITY-002
 *
 * Thanh Dien Manifestation Intelligence Adapter
 *
 * Responsibility:
 * Exposes manifestation intelligence
 * insights to visual consumers.
 *
 * Governance:
 * - Adapter only
 * - No decision logic
 * - No identity mutation
 */


import type {
    ThanhDienManifestationInsight
} from "../ThanhDienManifestationInsight";


export interface ThanhDienManifestationVisualInsight {


    readonly identityId: string;


    readonly visualState: string;


    readonly confidence: number;


}


export class ThanhDienManifestationIntelligenceAdapter {


    adapt(
        insight:
            ThanhDienManifestationInsight
    ):
    ThanhDienManifestationVisualInsight {


        return {

            identityId:
                insight.identityId,


            visualState:
                insight.currentState,


            confidence:
                insight.confidence

        };
    }

}
