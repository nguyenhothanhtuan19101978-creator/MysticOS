/**
 * MCK-CONSCIOUSNESS-127.8
 *
 * ThanhDien Consciousness Avatar Surface
 *
 * Responsibility:
 * Runtime avatar surface observation contract.
 *
 * Governance:
 *
 * - Read model only
 * - No rendering logic
 * - No identity mutation
 */


export interface ThanhDienConsciousnessAvatarSurface {

    readonly identityId:string;


    readonly presenceMode:string;


    readonly intensity:number;


    readonly evolutionStage:string;


    readonly active:boolean;


    readonly evidenceReferences:
        readonly string[];

}