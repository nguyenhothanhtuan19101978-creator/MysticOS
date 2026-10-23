// src/components/intelligence/evolution/LearningCyclePanel.tsx


import {

    useState

} from "react";



import {

    CapabilityGrowthCard

} from "./CapabilityGrowthCard";



import type {

    CapabilityGrowth

} from "./CapabilityGrowthCard";








export function LearningCyclePanel(){



    const [

        cycles

    ] = useState<CapabilityGrowth[]>([


        {


            id:
            "cycle-001",


            capability:
            "Runtime Optimization",


            improvement:
            14,


            learning:
            "Performance pattern analysis",


            cycle:
            128


        }



    ]);







    return (


        <section>


            <h2>

                🧬 Self Evolution

            </h2>



            {

                cycles.map(

                    cycle =>


                    <CapabilityGrowthCard

                        key={
                            cycle.id
                        }

                        growth={
                            cycle
                        }

                    />

                )

            }



        </section>


    );


}