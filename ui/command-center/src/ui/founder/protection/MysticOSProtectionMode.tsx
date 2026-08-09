import type {

    ProtectionModeContract

}
from "../contracts/ProtectionModeContract";



interface Props {


    protection:

        ProtectionModeContract;

}



export function MysticOSProtectionMode({

    protection

}:Props){



    if(!protection.enabled){

        return null;

    }



    return (

        <section


            data-protection-state={

                protection.state

            }

            style={{


                border:

                    "1px solid crimson",



                padding:

                    "20px",



                borderRadius:

                    "16px"

            }}

        >


            <h3>

                MysticOS Protection Mode

            </h3>



            <p>

                State:

                {" "}

                {protection.state}

            </p>



        </section>

    );

}