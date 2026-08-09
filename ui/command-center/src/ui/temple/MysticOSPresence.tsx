import {
    useEffect,
    useState
}
from "react";


import {
    useMysticOSState
}
from "./state/MysticOSStateProvider";


import {
    resolvePresenceResponse
}
from "./state/MysticOSPresenceResponse";


import {
    resolveFounderIntent
}
from "./state/FounderIntentResolver";


import {
    resolveMysticOSInteraction
}
from "./state/MysticOSInteractionResolver";



export function MysticOSPresence(){


    const mysticState =

        useMysticOSState();



    const [pulse,setPulse] =

        useState(false);



    const [focused,setFocused] =

        useState(false);



    const founderIntent =

        resolveFounderIntent(

            focused

        );



    const interactionState =

        resolveMysticOSInteraction(

            founderIntent.intent,

            mysticState.state

        );



    const response =

        resolvePresenceResponse(

            focused,

            mysticState.state

        );



    useEffect(()=>{


        const timer =

            setInterval(()=>{


                setPulse(

                    value => !value

                );


            },2000);



        return ()=>{


            clearInterval(timer);


        };


    },[]);



    return (


        <div


            onMouseEnter={()=>{


                setFocused(true);


            }}



            onMouseLeave={()=>{


                setFocused(false);


            }}



            onClick={()=>{


                console.log(

                    interactionState

                );


            }}



            style={{


                width:"180px",


                height:"180px",


                borderRadius:"50%",



                background:

                `
                radial-gradient(
                    circle,
                    #ffffff,
                    #ffd700 30%,
                    #8a6d00 60%,
                    transparent 72%
                )
                `,



                transform:

                    pulse

                    ?

                    `scale(${response.scale + 0.03})`

                    :

                    `scale(${response.scale})`,



                transition:

                    "all 1200ms ease",



                boxShadow:

                    response.glow



            }}

        />


    );

}