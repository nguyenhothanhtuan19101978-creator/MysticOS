/**
 * MCK-CONSCIOUSNESS-127.10
 *
 * ThanhDien Avatar Surface ViewModel
 *
 * Responsibility:
 * UI consumption contract.
 *
 * Governance:
 *
 * - Presentation model only
 * - No domain mutation
 * - No runtime execution
 */


export interface ThanhDienAvatarSurfaceViewModel {


    /**
     * Identity display reference.
     */
    readonly identityId: string;


    /**
     * Consciousness label.
     */
    readonly consciousnessLabel: string;


    /**
     * Current visual state.
     */
    readonly visualState: string;


    /**
     * Evolution stage display.
     */
    readonly evolutionStage: string;


    /**
     * Observation timestamp.
     */
    readonly observedAt: string;

}