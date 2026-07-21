import type { Decision } from "./Decision";
import { calculateScore } from "./DecisionScore";

export class DecisionEngine {

    async evaluate(

        decisions: Decision[]

    ) {

        if (!decisions.length) return;

        const ranked =

            decisions

                .map(d => ({

                    decision: d,

                    score:

                        calculateScore(d),

                }))

                .sort(

                    (a,b)=>

                        b.score-a.score

                );

        const best = ranked[0];

        console.log(

            "BEST DECISION:",

            best.decision.title,

            best.score

        );

        await best.decision.execute();

    }

}

export const decisionEngine =

    new DecisionEngine();