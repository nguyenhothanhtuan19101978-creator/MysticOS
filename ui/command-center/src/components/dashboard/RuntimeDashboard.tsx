// src/components/dashboard/RuntimeDashboard.tsx


import type {
    KernelStatus
} from "../../core/status";


import {
    RuntimeMetrics
} from "../runtime";


import {

    ConstitutionIntelligencePanel

}
from "../constitution/ConstitutionIntelligencePanel";


interface Props {

    status:
        KernelStatus;

}






export function RuntimeDashboard(
    {
        status
    }: Props
){



    return (

        <div
            style={{
                display:"grid",
                gap:"20px",
                padding:"30px"
            }}
        >



            <h1>
                🌌 MysticOS Command Center
            </h1>


<ConstitutionIntelligencePanel />



            <section
                style={{
                    border:"1px solid #333",
                    padding:"20px",
                    borderRadius:"12px"
                }}
            >


                <h2>
                    🧠 System Overview
                </h2>



                <p>
                    Status:
                    {" "}
                    {
                        status.online
                        ?
                        "ONLINE"
                        :
                        "OFFLINE"
                    }
                </p>



                <p>
                    Health:
                    {" "}
                    {
                        status.health
                    }
                </p>



                <p>
                    Lifecycle:
                    {" "}
                    {
                        status.lifecycle
                    }
                </p>


            </section>








            <RuntimeMetrics

                status={
                    status
                }

            />






        </div>

    );


}