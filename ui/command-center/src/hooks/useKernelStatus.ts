// src/hooks/useKernelStatus.ts


import {
    useEffect,
    useState
} from "react";


import type {
    KernelStatus
} from "../core/status";



import {
    kernel
} from "../core/kernel";





export function useKernelStatus(){



    const [status,setStatus] =
        useState<KernelStatus>(



            {

                online:
                    kernel.isOnline(),


                health:
                    "UNKNOWN",


                lifecycle:
                    kernel.isOnline()
                    ?
                    "RUNNING"
                    :
                    "STOPPED",


                uptime:
                    kernel.getUptime(),


                services:
                    [],


                timestamp:
                    Date.now()

            }


        );







    useEffect(()=>{



        const update = ()=>{


            const state =
                kernel.getState();



            setStatus({


                online:
                    state.online,



                health:
                    state.health
                    ??
                    "UNKNOWN",



                lifecycle:
                    state.lifecycle
                    ??
                    (
                        state.online
                        ?
                        "RUNNING"
                        :
                        "STOPPED"
                    ),



                uptime:
                    state.uptime,



                services:
                    state.services,



                timestamp:
                    Date.now()


            });



        };






        const unsubscribeStarted =

            kernel.eventBus.on(

                "kernel.started",

                update

            );






        const unsubscribeReady =

            kernel.eventBus.on(

                "system.ready",

                update

            );







        const unsubscribeShutdown =

            kernel.eventBus.on(

                "kernel.shutdown",

                update

            );








        update();






        return ()=>{


            unsubscribeStarted?.();


            unsubscribeReady?.();


            unsubscribeShutdown?.();



        };




    },[]);






    return status;



}