import {

    MysticInfoCard

}
from "../cards/MysticInfoCard";



interface Props {


    evidence:

        string;

}



export function ConstitutionSurfacePanel({

    evidence

}:Props){



    return (

        <MysticInfoCard


            icon="🏛"


            title="Constitution"

        >

            <p>

                Evidence:

                {" "}

                {evidence}

            </p>


        </MysticInfoCard>

    );

}