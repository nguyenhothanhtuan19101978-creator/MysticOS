// src/ui/runtime/RuntimeIntelligenceDashboard.tsx


import {

    useEffect,

    useState

}

from "react";



import {

    runtimeIntelligence

}

from "../../core/runtime";



import type {

    RuntimeIntelligenceState

}

from "../../core/runtime";





export function RuntimeIntelligenceDashboard(){



    const [

        state,

        setState

    ] = useState<RuntimeIntelligenceState>(

        runtimeIntelligence.getSnapshot()

    );





    useEffect(()=>{


        const timer =

        setInterval(()=>{


            setState(

                runtimeIntelligence.getSnapshot()

            );


        },2000);





        return ()=>{


            clearInterval(timer);


        };



    },[]);





    return (

        <div>


            <h2>

                🧠 Runtime Intelligence

            </h2>



            <p>

                Health:

                {state.health}

            </p>



            <p>

                Runtime:

                {state.runtime}

            </p>



            <p>

                Kernel:

                {state.kernel}

            </p>



            <p>

                Events:

                {state.events}

            </p>



            <p>

                Worlds:

                {state.worlds}

            </p>



            <p>

                Agents:

                {state.agents}

            </p>



            <p>

                Version:

                {state.version}

            </p>


        </div>

    );

}