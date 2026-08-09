import {

    MysticInfoCard

}
from "../cards/MysticInfoCard";



interface Props {


    status:

        string;



}



export function IntelligenceSurfacePanel({

    status

}:Props){


    return (

        <MysticInfoCard


            icon="🧠"


            title="Mystic Intelligence"

        >

            <p>

                Status:

                {" "}

                {status}

            </p>


        </MysticInfoCard>

    );

}