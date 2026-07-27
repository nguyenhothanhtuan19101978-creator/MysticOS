import {
    runtimeLearningMemory
} from "../../../../runtime/RuntimeLearningMemory";

export type EvolutionSignalType =
    | "IMPROVEMENT"
    | "FAILURE"
    | "ADAPTATION"
    | "DISCOVERY"
    | "OPTIMIZATION";



export interface EvolutionSignal {

    type: EvolutionSignalType;

    source:string;

    message:string;

    impact:number;

    timestamp:number;

}



export class EvolutionSignalCollector {


    collect():EvolutionSignal[] {


        const memories =
            runtimeLearningMemory.all();



        return memories.map(
            memory => ({

                type:
                    this.mapType(
                        memory.type
                    ),

                source:
                    "RuntimeLearningMemory",


                message:
                    memory.message,


                impact:
                    this.calculateImpact(
                        memory.type
                    ),


                timestamp:
                    memory.timestamp

            })
        );


    }



    private mapType(
        type:string
    ):EvolutionSignalType {


        switch(type){


            case "FAILURE":

                return "FAILURE";


            case "RECOVERY":

                return "ADAPTATION";


            case "PERFORMANCE":

                return "OPTIMIZATION";


            case "BEHAVIOR":

                return "DISCOVERY";


            default:

                return "IMPROVEMENT";

        }

    }




    private calculateImpact(
        type:string
    ):number {


        switch(type){

            case "FAILURE":

                return 40;


            case "RECOVERY":

                return 70;


            case "PERFORMANCE":

                return 80;


            case "BEHAVIOR":

                return 60;


            default:

                return 50;

        }

    }


}


export const evolutionSignalCollector =
    new EvolutionSignalCollector();