/**
 * MysticOS Governance Node
 *
 * MCK-003.GOV.SEC.6.4
 */


export type GovernanceNodeType =


    | "AGENT"

    | "RUNTIME"

    | "MEMORY"

    | "KNOWLEDGE"

    | "SYSTEM";





export interface GovernanceNode {


    id:string;


    type:GovernanceNodeType;


    version:string;


    active:boolean;


}
