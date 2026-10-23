import type {
    EvolutionSignal
} from "./EvolutionSignalCollector";



export interface EvolutionDecision {


    action:
        | "EVOLVE"
        | "WAIT";


    reason:string;


    confidence:number;


}



export class EvolutionDecisionBridge {



    evaluate(
        signals:
        EvolutionSignal[]
    ):
    EvolutionDecision {



        if(signals.length === 0){

            return {

                action:"WAIT",

                reason:
                "No evolution signals",

                confidence:0

            };

        }



        const score =
            signals.reduce(

                (
                    total,
                    signal
                ) =>
                    total + signal.impact,

                0

            )
            /
            signals.length;



        if(score >= 60){


            return {

                action:"EVOLVE",

                reason:
                "Positive evolution pressure detected",

                confidence:
                score

            };


        }



        return {

            action:"WAIT",

            reason:
            "Evolution threshold not reached",

            confidence:
            score

        };


    }


}


export const evolutionDecisionBridge =
    new EvolutionDecisionBridge();