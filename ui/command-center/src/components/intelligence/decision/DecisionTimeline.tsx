// src/components/intelligence/decision/DecisionTimeline.tsx


import {

    useState

} from "react";



import {

    DecisionCard

} from "./DecisionCard";



import type {

    Decision

} from "./DecisionCard";








export function DecisionTimeline(){



    const [

        decisions

    ] = useState<Decision[]>([


        {


            id:
            "decision-001",


            action:
            "Optimize Runtime",


            reason:
            "Runtime performance detected",


            confidence:
            92,


            status:
            "completed",


            timestamp:
            Date.now()


        }


    ]);







    return (


        <section>


            <h2>

                🧠 Autonomous Decisions

            </h2>



            {

                decisions.map(

                    decision =>


                    <DecisionCard

                        key={
                            decision.id
                        }

                        decision={
                            decision
                        }


                    />


                )

            }


        </section>


    );


}