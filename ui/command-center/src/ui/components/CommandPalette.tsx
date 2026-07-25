// src/ui/components/CommandPalette.tsx


/**
 * Command Palette Interface
 *
 * MCK-002.8.5.4
 *
 * Central command hub for MysticOS.
 */



import {

    useState

} from "react";



import {

    commandRegistry

} from "../../core/command/CommandRegistry";


import type {

    MysticCommand

} from "../../core/command/CommandRegistry";



import {

    commandExecutor

} from "../../core/command/CommandExecutor";







export function CommandPalette(){



    const [

        search,

        setSearch

    ] = useState("");







    const commands:

    MysticCommand[] =

        commandRegistry

            .all()

            .filter(

                command =>

                command.label

                    .toLowerCase()

                    .includes(

                        search

                            .toLowerCase()

                    )

            );







    const execute = (

        commandId:string

    ):void => {



        commandExecutor.execute(

            commandId

        );


    };







    return (



        <div

            style={{


                padding:
                    "20px",


                borderRadius:
                    "16px"


            }}

        >



            <h2>

                🧙 Mystic Commands

            </h2>





            <input

                value={
                    search
                }

                onChange={

                    event =>

                    setSearch(

                        event.target.value

                    )

                }

                placeholder="Search command..."

                style={{


                    width:
                        "100%",


                    padding:
                        "10px",


                    marginBottom:
                        "16px"


                }}

            />







            {

                commands.map(

                    command => (



                        <button

                            key={
                                command.id
                            }

                            onClick={

                                () =>

                                execute(

                                    command.id

                                )

                            }

                            style={{


                                display:
                                    "block",


                                width:
                                    "100%",


                                padding:
                                    "12px",


                                marginBottom:
                                    "8px",


                                cursor:
                                    "pointer"


                            }}

                        >


                            🚀 {command.label}



                        </button>



                    )

                )

            }



        </div>


    );

}