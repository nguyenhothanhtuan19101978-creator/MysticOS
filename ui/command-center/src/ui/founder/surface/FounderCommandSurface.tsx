import type {

    FounderCommandContract

}
from "../commands/FounderCommandContract";



interface Props {


    commands:

        FounderCommandContract[];



    visible:

        boolean;

}



export function FounderCommandSurface({

    commands,

    visible

}: Props){



    if(!visible){

        return null;

    }



    return (

        <section


            data-founder-command-surface="visible"


            style={{


                background:

                    "rgba(0,0,0,0.88)",



                border:

                    "1px solid gold",



                color:

                    "gold",



                padding:

                    "24px",



                borderRadius:

                    "18px"

            }}

        >


            <h2>

                Founder Commands

            </h2>



            {

                commands.map(command => (


                    <div


                        key={

                            command.id

                        }


                    >


                        <strong>

                            {command.label}

                        </strong>



                        <p>

                            {command.description}

                        </p>


                    </div>


                ))

            }


        </section>

    );

}