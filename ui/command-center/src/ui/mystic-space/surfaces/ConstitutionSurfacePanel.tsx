import {
    MysticInfoCard
}
from "../cards/MysticInfoCard";


import type {
    MysticConstitutionSurface
}
from "../adapter/MysticConstitutionSurfaceAdapter";



interface Props {

    constitution:
        MysticConstitutionSurface;

}



export function ConstitutionSurfacePanel({

    constitution

}: Props){


    return (

        <MysticInfoCard

            icon="🏛"

            title="Constitution"

        >

            <p>

                State:

                {" "}

                {constitution.state}

            </p>


            <p>

                Evidence:

                {" "}

                {constitution.evidence}

            </p>


            <p>

                Approved:

                {" "}

                {String(
                    constitution.approved
                )}

            </p>


        </MysticInfoCard>

    );

}