// src/components/intelligence/IntelligenceDashboardPanel.tsx


import {

    useEffect,

    useState

} from "react";



import {

    IntelligenceCommandBridge

} from "../../core/intelligence";



import type {

    IntelligenceStatus

} from "../../core/intelligence";








const bridge =
    new IntelligenceCommandBridge();








export function IntelligenceDashboardPanel(){



    const [

        status,

        setStatus

    ] = useState<IntelligenceStatus | null>(
        null
    );







    useEffect(()=>{


        setStatus(

            bridge.status()

        );


        const timer =

            setInterval(()=>{


                setStatus(

                    bridge.status()

                );


            },3000);




        return ()=>


            clearInterval(
                timer
            );



    },[]);







    if(!status){


        return (

            <div>

                Loading Intelligence...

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

                🧠 Mystic Intelligence

            </h2>





            <p>

                Status:

                {" "}

                {
                    status.online
                    ?

                    "ONLINE"

                    :

                    "OFFLINE"
                }

            </p>





            <p>

                Insights:

                {" "}

                {status.insights}

            </p>





            <p>

                Learning Signals:

                {" "}

                {status.learningSignals}

            </p>





            <p>

                Adaptive Responses:

                {" "}

                {status.adaptiveResponses}

            </p>





            <p>

                Mode:

                {" "}

                {status.state}

            </p>





        </section>


    );



}