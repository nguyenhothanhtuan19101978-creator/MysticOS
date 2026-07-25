// src/ui/hooks/useRuntimeStatus.ts


import {

    useEffect,

    useState

}

from "react";



import {

    runtimeDashboardBridge

}

from "../../core/runtime";



export function useRuntimeStatus(){



    const [status,setStatus] =

        useState(

            runtimeDashboardBridge
            .getState()

        );




    useEffect(()=>{


        const timer =

            setInterval(()=>{


                setStatus(

                    runtimeDashboardBridge
                    .getState()

                );


            },2000);



        return ()=>{

            clearInterval(timer);

        };


    },[]);



    return status;


}