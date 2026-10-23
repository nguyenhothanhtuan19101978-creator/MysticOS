// src/components/runtime/RuntimeMetrics.tsx


import type {
    KernelStatus
} from "../../core/status";





interface Props {


    status:
        KernelStatus;


}






export function RuntimeMetrics(
    {
        status
    }:Props
){



    return (

        <div
            style={{
                border:"1px solid #333",
                padding:"20px",
                borderRadius:"12px"
            }}
        >


            <h2>
                ⚡ Runtime Metrics
            </h2>



            <p>
                Uptime:
                {" "}
                {
                    status.uptime
                }
                ms
            </p>



            <p>
                Last Update:

                {" "}

                {
                    new Date(
                        status.timestamp
                    )
                    .toLocaleTimeString()
                }

            </p>



            <p>
                Active Services:

                {" "}

                {
                    status.services.length
                }

            </p>



        </div>

    );


}