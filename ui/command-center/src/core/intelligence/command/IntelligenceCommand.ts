/**
 * Mystic Intelligence Framework (MIF)
 *
 * IntelligenceCommand
 *
 * Defines executable intelligence commands.
 *
 * MCK-027.1
 */


import type {
    IntelligenceCommandResult
}
from "./IntelligenceCommandResult";





export interface IntelligenceCommand {


    /**
     * Unique command identity
     */
    id:string;



    /**
     * Human readable description
     */
    description:string;





    /**
     * Execute command
     */
    execute(

        payload?: unknown

    ):
    Promise<IntelligenceCommandResult>;



}