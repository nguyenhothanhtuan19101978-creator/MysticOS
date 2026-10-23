/**
 * MysticOS Architecture Intelligence
 *
 * Evolution Action Contract
 *
 * Defines controlled architecture changes.
 *
 * MCK-019.C.6.6.5
 */



export type EvolutionActionType =


    "REFACTOR_MODULE"


    |


    "REMOVE_DEPENDENCY"


    |


    "RESTORE_LAYER"


    |


    "OPTIMIZE_STRUCTURE"




    |


    "NO_ACTION";







export interface EvolutionAction {



    type:
        EvolutionActionType;



    target?:string;



    description:string;



    approved:boolean;



    timestamp:string;



}