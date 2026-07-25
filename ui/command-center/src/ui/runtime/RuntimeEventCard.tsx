// src/ui/runtime/RuntimeEventCard.tsx


import type {

    RuntimeEvent

}

from "../../core/events";



interface Props {

    event: RuntimeEvent;

}



export function RuntimeEventCard(

    {

        event

    }: Props

){


    return (

        <div>


            <strong>

                {event.type}

            </strong>


            <div>

                {event.message}

            </div>


            <small>

                {event.source}

                {" | "}

                {
                    new Date(
                        event.timestamp
                    )
                    .toLocaleTimeString()
                }

            </small>


        </div>

    );

}