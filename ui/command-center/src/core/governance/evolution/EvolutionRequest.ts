/**
 * MysticOS Evolution Request
 *
 * MCK-003.GOV.SEC.6.3
 */


export type EvolutionType =


    | "KNOWLEDGE_UPDATE"

    | "MODEL_IMPROVEMENT"

    | "SYSTEM_OPTIMIZATION"

    | "ARCHITECTURE_CHANGE";





export interface EvolutionRequest {


    agentId:string;


    type:EvolutionType;


    description:string;


    timestamp:number;


}