/**
 * MysticOS Architecture Intelligence
 *
 * Evolution Record
 *
 * Stores architecture evolution history.
 *
 * MCK-019.C.6.6.6
 */



import type {
    EvolutionActionType
} from "./EvolutionAction";





export interface EvolutionRecord {


    id:string;


    action:
        EvolutionActionType;



    description:string;



    success:boolean;



    result:string;



    timestamp:string;



}