// src/components/status/SystemStatusPanel.tsx


import type {
    KernelStatus
} from "../../core/status";




interface Props {


    status:
        KernelStatus;


}






export function SystemStatusPanel(
    {
        status
    }:Props
){



    return (

        <div
            style={{
                padding:"20px",
                border:"1px solid #333",
                borderRadius:"12px"
            }}
        >


            <h2>
                🌌 MysticOS
            </h2>



            <p>
                STATUS:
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
                HEALTH:
                {" "}
                {status.health}
            </p>




            <p>
                LIFECYCLE:
                {" "}
                {status.lifecycle}
            </p>




            <p>
                UPTIME:
                {" "}
                {status.uptime}
                ms
            </p>




            <p>
                SERVICES:
                {" "}
                {
                    status.services.length
                }
            </p>



        </div>

    );


}