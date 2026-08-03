/**
 * MysticOS Constitution Query
 *
 * Constitution Query Result Model v1.0
 *
 * Purpose:
 * - Define readonly query response
 * - Separate UI query contract
 *
 * Boundary:
 * - Read only
 * - No authority
 * - No mutation
 * - No execution
 */


import type {
    ConstitutionCommandState
} from "../command/ConstitutionCommandState";



export interface ConstitutionQueryResult {


    query:
        string;


    state:
        ConstitutionCommandState;


    success:
        boolean;


    timestamp:
        number;


    readonly:
        true;
}