import type {
    MCKEvolutionResult
} from "./MCKEvolutionContract";



export interface MCKEvolutionEvidence {


    state:
        string;


    evolved:
        boolean;


    timestamp:
        number;

}



export class MCKEvolutionEvidenceAdapter {



    create(

        result:
            MCKEvolutionResult

    ):
        MCKEvolutionEvidence {


        return {


            state:
                result.nextState,


            evolved:
                result.evolved,


            timestamp:
                Date.now()

        };

    }


}