/**
 * MysticOS Runtime Healing Command Governance Guard v1.0
 *
 * Role:
 * - Validate command access before execution
 * - Protect Constitution command boundary
 * - No command execution authority
 */



import {

    runtimeHealingConstitutionCommandRegistry

}
from "./RuntimeHealingConstitutionCommandRegistry";








export type CommandGovernanceDecision =

    | "ALLOW"

    | "DENY";







export interface RuntimeHealingCommandGovernanceResult {


    command:string;


    decision:CommandGovernanceDecision;


    reason:string;


    readonly:boolean;


    timestamp:number;


}








export class RuntimeHealingCommandGovernanceGuard {






    validate(

        command:string,

        intent:"READ"|"EXECUTE"|"MUTATE"

    ):

    RuntimeHealingCommandGovernanceResult {





        const definition =

            runtimeHealingConstitutionCommandRegistry.find(

                command

            );






        if(!definition){


            return {


                command,


                decision:"DENY",


                reason:

                    "Command is not registered.",


                readonly:false,


                timestamp:
                    Date.now()


            };


        }







        if(

            intent !== "READ"

        ){


            return {


                command,


                decision:"DENY",


                reason:

                    "Constitution commands are read-only.",


                readonly:
                    definition.readonly,


                timestamp:
                    Date.now()


            };


        }







        return {


            command,


            decision:"ALLOW",


            reason:

                "Read-only constitution command approved.",


            readonly:
                definition.readonly,


            timestamp:
                Date.now()


        };


    }





}







export const runtimeHealingCommandGovernanceGuard =

    new RuntimeHealingCommandGovernanceGuard();