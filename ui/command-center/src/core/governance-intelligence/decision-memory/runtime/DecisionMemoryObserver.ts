import type {
    DecisionMemorySnapshot
} from "./DecisionMemorySnapshot";



export interface DecisionMemoryChange {


    changed:
        boolean;


    previousCount:
        number;


    currentCount:
        number;


    added:
        number;


    removed:
        number;


}



export class DecisionMemoryObserver {



    compare(
        previous: DecisionMemorySnapshot,
        current: DecisionMemorySnapshot
    ):
        DecisionMemoryChange {



        const previousIds =
            new Set(
                previous.decisions.map(
                    decision =>
                        decision.id
                )
            );



        const currentIds =
            new Set(
                current.decisions.map(
                    decision =>
                        decision.id
                )
            );



        const added =
            current.decisions.filter(
                decision =>
                    !previousIds.has(
                        decision.id
                    )
            ).length;



        const removed =
            previous.decisions.filter(
                decision =>
                    !currentIds.has(
                        decision.id
                    )
            ).length;



        return {

            changed:
                added > 0 ||
                removed > 0,


            previousCount:
                previous.totalDecisions,


            currentCount:
                current.totalDecisions,


            added,


            removed

        };


    }


}



export const decisionMemoryObserver =
    new DecisionMemoryObserver();

