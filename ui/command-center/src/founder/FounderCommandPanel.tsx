// src/founder/FounderCommandPanel.tsx


import {

    runtimeCommandBus

}

from "../core/commands";





function sendCommand(

    type:string

){


    runtimeCommandBus.dispatch({


        id:

        crypto.randomUUID(),



        type,



        source:

        "Founder",



        timestamp:

        Date.now()



    });


}





export default function FounderCommandPanel(){



    return (


        <div>


            <h2>

                🔱 Founder Command Panel

            </h2>




            <button

                onClick={()=>

                    sendCommand(

                        "REFRESH_RUNTIME"

                    )

                }

            >

                Refresh Runtime

            </button>





            <button

                onClick={()=>

                    sendCommand(

                        "CLEAR_EVENTS"

                    )

                }

            >

                Clear Events

            </button>





            <button

                onClick={()=>

                    sendCommand(

                        "INITIALIZE_SPATIAL"

                    )

                }

            >

                Initialize Spatial

            </button>





            <button

                onClick={()=>

                    sendCommand(

                        "ACTIVATE_COMPANION"

                    )

                }

            >

                Activate Companion

            </button>



        </div>


    );


}