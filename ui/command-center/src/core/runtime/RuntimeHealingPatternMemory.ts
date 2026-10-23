/**
 * MysticOS Runtime Healing Pattern Memory v1.0
 *
 * Role:
 * - Store runtime healing behavior patterns
 * - Convert learning signals into reusable observations
 * - No execution authority
 * - No healing decision authority
 */


export interface RuntimeHealingPattern {

    component:string;

    action:string;

    totalOccurrences:number;

    successCount:number;

    failureCount:number;

    averageConfidence:number;

    lastObserved:number;

}



export class RuntimeHealingPatternMemory {


    private patterns:
        Map<string, RuntimeHealingPattern> =
            new Map();



    record(

        component:string,

        action:string,

        success:boolean,

        confidence:number

    ):RuntimeHealingPattern {


        const key =
            `${component}:${action}`;



        const existing =
            this.patterns.get(key);



        if(!existing){


            const pattern:RuntimeHealingPattern = {

                component,

                action,

                totalOccurrences:1,

                successCount:
                    success ? 1 : 0,

                failureCount:
                    success ? 0 : 1,

                averageConfidence:
                    confidence,

                lastObserved:
                    Date.now()

            };


            this.patterns.set(
                key,
                pattern
            );


            return pattern;

        }





        existing.totalOccurrences += 1;


        if(success){

            existing.successCount += 1;

        }
        else {

            existing.failureCount += 1;

        }



        existing.averageConfidence =

            (
                existing.averageConfidence +
                confidence
            )
            /
            2;



        existing.lastObserved =
            Date.now();



        return existing;


    }





    getAll():

    RuntimeHealingPattern[] {


        return [
            ...this.patterns.values()
        ];

    }





    find(

    component:string,

    action?:string

):

RuntimeHealingPattern[] {


    return this.getAll()
        .filter(

            pattern => {


                if(

                    pattern.component !== component

                ){

                    return false;

                }



                if(

                    action &&

                    pattern.action !== action

                ){

                    return false;

                }



                return true;


            }

        );

}

}



export const runtimeHealingPatternMemory =

    new RuntimeHealingPatternMemory();