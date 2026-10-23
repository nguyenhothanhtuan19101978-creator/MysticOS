/**
 * MysticOS Runtime Healing Constitution Command Registry v1.0
 *
 * Role:
 * - Register constitution healing commands
 * - Provide command discovery metadata
 * - No execution authority
 */



import type {

    RuntimeHealingMIFCommand

}
from "./RuntimeHealingMIFCommandAdapter";







export interface RuntimeHealingCommandDefinition {


    command:RuntimeHealingMIFCommand;


    description:string;


    domain:string;


    readonly:boolean;


}








export class RuntimeHealingConstitutionCommandRegistry {





    private commands:

        RuntimeHealingCommandDefinition[] = [



            {

                command:

                    "constitution.runtime.healing.status",


                description:

                    "Query runtime healing constitution status.",


                domain:

                    "CONSTITUTION_RUNTIME_HEALING",


                readonly:true

            },





            {

                command:

                    "constitution.runtime.healing.audit",


                description:

                    "Query runtime healing constitution audit.",


                domain:

                    "CONSTITUTION_RUNTIME_HEALING",


                readonly:true

            },





            {

                command:

                    "constitution.runtime.healing.risk",


                description:

                    "Query runtime healing constitution risk.",


                domain:

                    "CONSTITUTION_RUNTIME_HEALING",


                readonly:true

            }


        ];








    list():

    RuntimeHealingCommandDefinition[] {


        return [

            ...this.commands

        ];

    }








    find(

        command:string

    ):


    RuntimeHealingCommandDefinition | undefined {


        return this.commands.find(

            item =>

                item.command === command

        );


    }




}








export const runtimeHealingConstitutionCommandRegistry =

    new RuntimeHealingConstitutionCommandRegistry();