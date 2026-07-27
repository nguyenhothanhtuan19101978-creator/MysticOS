// src/workspaces/founder/intelligence/IntelligenceDashboard.tsx


import {

    intelligenceEngine

} from "../../../core/intelligence";



import HealthCard from "./cards/HealthCard";


import RuntimeCard from "./cards/RuntimeCard";


import ActivityCard from "./cards/ActivityCard";


import SecurityCard from "./cards/SecurityCard";


import LiveIntelligenceFeed from "./LiveIntelligenceFeed";





export default function IntelligenceDashboard(){



    const snapshot =

        intelligenceEngine.generateSnapshot();





    return (



        <section

            className="
                space-y-6
                p-6
            "

        >



            <header>



                <h2

                    className="
                        text-2xl
                        font-bold
                    "

                >

                    Founder Intelligence Dashboard

                </h2>




                <p

                    className="
                        text-sm
                        text-muted-foreground
                    "

                >

                    MysticOS live cognitive operational overview

                </p>



            </header>





            <div

                className="
                    grid
                    grid-cols-1
                    md:grid-cols-2
                    gap-6
                "

            >



                <HealthCard

                    snapshot={snapshot}

                />



                <RuntimeCard

                    snapshot={snapshot}

                />



                <ActivityCard

                    snapshot={snapshot}

                />



                <SecurityCard

                    snapshot={snapshot}

                />



            </div>





            <LiveIntelligenceFeed />




        </section>


    );

}