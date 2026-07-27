// src/workspaces/founder/panels/RuntimePanel.tsx


import {

    runtimeMonitor

} from "../../../core/operations";



export default function RuntimePanel(){


    const runtime =

        runtimeMonitor.getSnapshot();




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

                Runtime Status

            </h2>



            <div>


                <p>

                    Runtime:
                    {" "}
                    {runtime.runtimeId}

                </p>



                <p>

                    Status:
                    {" "}
                    {runtime.status}

                </p>



                <p>

                    Active Commands:
                    {" "}
                    {runtime.activeCommands}

                </p>



                <p>

                    Last Activity:
                    {" "}
                    {
                        new Date(

                            runtime.lastActivity

                        ).toLocaleString()

                    }

                </p>


            </div>


        </section>

    );

}