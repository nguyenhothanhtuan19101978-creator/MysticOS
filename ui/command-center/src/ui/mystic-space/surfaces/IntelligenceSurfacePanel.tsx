import {
    MysticInfoCard
} from "../cards/MysticInfoCard";


import type {
    MysticIntelligenceSurface
}
from "../adapter/MysticIntelligenceSurfaceAdapter";



interface Props {

    intelligence:
        MysticIntelligenceSurface;

}



export function IntelligenceSurfacePanel({

    intelligence

}: Props){


    return (

        <MysticInfoCard

            icon="🧠"

            title="Mystic Intelligence"

        >

            <p>

                State:

                {" "}

                {intelligence.state}

            </p>


            <p>

                Confidence:

                {" "}

                {intelligence.confidence}

            </p>


            <p>

                Observations:

                {" "}

                {intelligence.observations}

            </p>


        </MysticInfoCard>

    );

}