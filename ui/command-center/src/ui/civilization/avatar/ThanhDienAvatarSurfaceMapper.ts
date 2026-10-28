/**
 * MCK-CONSCIOUSNESS-127.13
 *
 * ThanhDien Avatar Surface Mapper
 *
 * Responsibility:
 * Maps consciousness avatar surface
 * into UI readable model.
 *
 * Governance:
 *
 * - Projection only
 * - No mutation
 */


import type {
    ThanhDienConsciousnessAvatarSurface
}
from "../../../core/agent/domain/manifestation/presence/ThanhDienConsciousnessAvatarSurface";



export interface ThanhDienAvatarSurfaceView {

    readonly identityId:string;

    readonly presenceMode:string;

    readonly intensity:number;

    readonly evolutionStage:string;

}



export function mapThanhDienAvatarSurface(
surface:
    ThanhDienConsciousnessAvatarSurface
):
ThanhDienAvatarSurfaceView {


    return {

        identityId:
            surface.identityId,


        presenceMode:
            surface.presenceMode,


        intensity:
            surface.intensity,


        evolutionStage:
            surface.evolutionStage

    };

}