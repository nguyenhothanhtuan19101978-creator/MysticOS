// src/components/dashboard/RuntimeDashboard.tsx


import type {
    KernelStatus
} from "../../core/status";





interface Props {


    status:
        KernelStatus;


}






export function RuntimeDashboard(
    {
        status
    }:Props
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





            <div
                style={{
                    border:"1px solid #333",
                    padding:"20px",
                    borderRadius:"12px"
                }}
            >


                <h2>
                    System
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
                    {status.health}
                </p>



                <p>
                    Lifecycle:
                    {" "}
                    {status.lifecycle}
                </p>



            </div>







            <div
                style={{
                    border:"1px solid #333",
                    padding:"20px",
                    borderRadius:"12px"
                }}
            >


                <h2>
                    Runtime
                </h2>



                <p>
                    Uptime:
                    {" "}
                    {status.uptime}
                    ms
                </p>



                <p>
                    Timestamp:
                    {" "}
                    {
                        new Date(
                            status.timestamp
                        )
                        .toLocaleTimeString()
                    }
                </p>


            </div>







            <div
                style={{
                    border:"1px solid #333",
                    padding:"20px",
                    borderRadius:"12px"
                }}
            >


                <h2>
                    Services
                </h2>



                <p>
                    Active Services:
                    {" "}
                    {
                        status.services.length
                    }
                </p>



            </div>




        </div>


    );


}