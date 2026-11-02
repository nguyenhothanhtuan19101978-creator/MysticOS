import {

    MysticInfoCard

}
from "../cards/MysticInfoCard";


import type {

    MysticRuntimeSurface

}
from "../adapter/MysticRuntimeSurfaceAdapter";



interface Props {


    runtime:

        MysticRuntimeSurface;

}



export function RuntimeSurfacePanel({

    runtime

}:Props){



    return (

        <MysticInfoCard


            icon="⚡"


            title="Runtime Core"

        >

            <p>

                Status:

                {" "}

                {runtime.status}

            </p>


            <p>

                Health:

                {" "}

                {runtime.health}

            </p>


                        <p>
                Lifecycle:
                {" "}
                {runtime.lifecycle}
            </p>

            <p>
                Registered Services:
                {" "}
                {runtime.services}
            </p>


        </MysticInfoCard>

    );

}