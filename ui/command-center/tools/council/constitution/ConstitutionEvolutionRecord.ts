/**
 * MysticOS Constitution Evolution Record
 *
 * MXA-AUTO-002.B.9
 */


export class ConstitutionEvolutionRecord {



    create(
        approval:any
    ){


        return {


            event:
                "CONSTITUTION_EVOLUTION",


            authority:
                approval.authority,


            result:
                approval.decision,


            timestamp:
                new Date()
                .toISOString()


        };


    }


}
