// src/components/intelligence/evolution/CapabilityMapPanel.tsx


import {

    useState

} from "react";



import {

    CapabilityNodeCard

} from "./CapabilityNodeCard";



import type {

    CapabilityNode

} from "./CapabilityNodeCard";








export function CapabilityMapPanel(){



    const [

        capabilities

    ] = useState<CapabilityNode[]>([



        {


            id:
            "cap-001",


            name:
            "Runtime Intelligence",


            category:
            "Core System",


            level:
            8,


            growth:
            82


        },



        {


            id:
            "cap-002",


            name:
            "Memory Prediction",


            category:
            "Learning",


            level:
            6,


            growth:
            60


        },



        {


            id:
            "cap-003",


            name:
            "Decision Accuracy",


            category:
            "Autonomy",


            level:
            9,


            growth:
            91


        }



    ]);







    return (


        <section>


            <h2>

                🧬 Capability Evolution Map

            </h2>



            {


                capabilities.map(

                    capability =>


                    <CapabilityNodeCard

                        key={
                            capability.id
                        }

                        capability={
                            capability
                        }

                    />

                )

            }



        </section>


    );


}