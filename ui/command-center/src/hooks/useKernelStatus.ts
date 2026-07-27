// src/hooks/useKernelStatus.ts


import {
    useEffect,
    useState
} from "react";



import type {
    KernelStatus
} from "../core/status";




export function useKernelStatus(){



    const [status,setStatus] =
        useState<KernelStatus>(


            {

                online:false,

                health:"UNKNOWN",

                lifecycle:"UNKNOWN",

                uptime:0,

                services:[],

                timestamp:Date.now()

            }


        );








    useEffect(()=>{



        const timer =
            setInterval(()=>{


                setStatus(
                    previous => ({


                        ...previous,


                        timestamp:
                            Date.now(),



                        uptime:
                            previous.uptime + 1000



                    })
                );



            },1000);





        return ()=>{

            clearInterval(timer);

        };



    },[]);






    return status;


}