// src/workspaces/founder/panels/SystemStatusPanel.tsx


import {

    systemStatusService

} from "../../../core/operations";



export default function SystemStatusPanel(){


    const status =

        systemStatusService.getStatus();




    return (

        <section

            className="
                rounded-lg
                border
                p-5
                space-y-3
            "

        >


            <h2

                className="
                    text-lg
                    font-semibold
                "

            >

                System Status

            </h2>



            <div>

                <p>

                    Name:
                    {" "}
                    {status.name}

                </p>


                <p>

                    Version:
                    {" "}
                    {status.version}

                </p>


                <p>

                    Status:
                    {" "}
                    {status.status}

                </p>


                <p>

                    Started:
                    {" "}
                    {new Date(

                        status.startedAt

                    ).toLocaleString()}

                </p>


            </div>


        </section>

    );

}