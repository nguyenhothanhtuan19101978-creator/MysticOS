// src/ui/runtime/RuntimeTimeline.tsx


import {

    useEffect,

    useState

}

from "react";



import {

    runtimeEventStream

}

from "../../core/events";



import type {

    RuntimeEvent

}

from "../../core/events";



import {

    RuntimeEventCard

}

from "./RuntimeEventCard";




export function RuntimeTimeline(){


    const [

        events,

        setEvents

    ] = useState<RuntimeEvent[]>(

        runtimeEventStream.latest(20)

    );




    useEffect(()=>{


        const timer =

        setInterval(()=>{


            setEvents(

                runtimeEventStream.latest(20)

            );


        },1000);



        return ()=>{


            clearInterval(timer);


        };


    },[]);





    return (

        <div>


            <h2>

                🌌 MysticOS Activity Timeline

            </h2>



            {

                events.map(

                    event => (


                        <RuntimeEventCard

                            key={event.id}

                            event={event}

                        />


                    )

                )

            }


        </div>

    );

}