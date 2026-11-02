// src/components/intelligence/memory/MemoryIntelligencePanel.tsx


import {
    useEffect,
    useState
} from "react";


import {
    memoryDashboardAdapter
} from "../../../core/runtime";



import type {
    MemoryDashboardState
} from "../../../core/runtime";





export function MemoryIntelligencePanel(){


    const [
        state,
        setState
    ] = useState<MemoryDashboardState | null>(
        null
    );





    useEffect(() => {
        const refresh = () => {
            setState(memoryDashboardAdapter.getState());
        };

        const initialTimer = setTimeout(refresh, 0);
        const timer = setInterval(refresh, 3000);

        return () => {
            clearTimeout(initialTimer);
            clearInterval(timer);
        };
    }, []);





    if(!state){


        return (

            <div>

                Loading Memory Intelligence...

            </div>

        );


    }





    return (

        <section

        style={{

            border:
            "1px solid #333",

            padding:
            "16px",

            borderRadius:
            "12px",

            background:
            "#111",

            color:
            "#fff"

        }}

        >


            <h2>

                🧠 Memory Intelligence

            </h2>



            <p>

                Health:

                {" "}

                {state.healthScore}%

            </p>



            <p>

                Learning:

                {" "}

                {state.learningStatus}

            </p>



            <p>

                Evolution:

                {" "}

                {state.evolutionStatus}

            </p>



            <p>

                Runtime Activities:

                {" "}

                {state.activityCount}

            </p>



        </section>

    );


}