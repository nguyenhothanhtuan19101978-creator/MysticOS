export interface FutureState {

    scenario: string;

    probability: number;

}


export class FutureStateSimulator {


    simulate(
        pattern: unknown
    ): FutureState {


        return {

            scenario:
                "possible-future-state",

            probability:
                0.5

        };

    }


}
