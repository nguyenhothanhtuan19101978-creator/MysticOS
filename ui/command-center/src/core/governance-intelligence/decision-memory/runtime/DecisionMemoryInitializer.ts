import {
    architectureDecisionRegistry
} from "../DecisionRegistry";


import {
    initialArchitectureDecisions
} from "../seeds/ArchitectureDecisionSeed";



export class DecisionMemoryInitializer {



    initialize(): void {


        const existing =
            architectureDecisionRegistry
                .getAll();



        initialArchitectureDecisions
            .forEach(
                decision => {


                    const duplicated =
                        existing.some(
                            item =>
                                item.id === decision.id
                        );


                    if(!duplicated){

                        architectureDecisionRegistry
                            .register(
                                decision
                            );

                    }

                }
            );

    }


}



export const decisionMemoryInitializer =
    new DecisionMemoryInitializer();
