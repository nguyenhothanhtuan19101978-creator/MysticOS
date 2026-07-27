// src/workspaces/founder/FounderDashboard.tsx


import SystemStatusPanel from "./panels/SystemStatusPanel";


import RuntimePanel from "./panels/RuntimePanel";


import ActivityTimeline from "./panels/ActivityTimeline";



export default function FounderDashboard(){



    return (

        <section

            className="
                space-y-6
                p-6
            "

        >


            <header>


                <h1

                    className="
                        text-2xl
                        font-bold
                    "

                >

                    Founder Operational Dashboard

                </h1>



                <p

                    className="
                        text-sm
                        text-muted-foreground
                    "

                >

                    MysticOS operational intelligence center

                </p>


            </header>



            <div

                className="
                    grid
                    grid-cols-1
                    lg:grid-cols-2
                    gap-6
                "

            >


                <SystemStatusPanel />


                <RuntimePanel />


            </div>




            <ActivityTimeline />



        </section>

    );

}