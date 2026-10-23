/**
 * MCK-CONSCIOUSNESS-127.22
 *
 * ThanhDien Civilization Awareness Surface Adapter
 *
 * Responsibility:
 * Converts civilization awareness projection
 * into awareness surface contract.
 *
 * Governance:
 *
 * - Projection transformation only
 * - UI surface binding only
 * - No intelligence execution
 * - No identity mutation
 */

import type {
    ThanhDienCivilizationAwarenessProjectionState
} from "./ThanhDienCivilizationAwarenessProjectionState";


export interface ThanhDienCivilizationAwarenessSurfaceBinding {

    /**
     * Stable identity reference.
     */
    readonly identityId: string;


    /**
     * Awareness domain.
     */
    readonly awarenessDomain: string;


    /**
     * Collective awareness level.
     */
    readonly awarenessLevel: number;


    /**
     * Surface activation state.
     */
    readonly active: boolean;


    /**
     * Number of awareness signals.
     */
    readonly signalCount: number;


    /**
     * Evidence chain.
     */
    readonly evidenceReferences:
        readonly string[];

}


/**
 * Converts civilization awareness projection
 * into surface binding model.
 */
export function adaptThanhDienCivilizationAwarenessSurface(
    projection:
        ThanhDienCivilizationAwarenessProjectionState
):
    ThanhDienCivilizationAwarenessSurfaceBinding {


    return {

        identityId:
            projection.identityId,


        awarenessDomain:
            projection.awarenessDomain,


        awarenessLevel:
            projection.collectiveIntelligenceLevel,


        active:
            projection.awarenessSignals.length > 0,


        signalCount:
            projection.awarenessSignals.length,


        evidenceReferences:
            [
                ...projection.evidenceReferences,
                "civilization-awareness-surface-binding"
            ]

    };

}
export const bindThanhDienCivilizationAwarenessSurface =
    adaptThanhDienCivilizationAwarenessSurface;