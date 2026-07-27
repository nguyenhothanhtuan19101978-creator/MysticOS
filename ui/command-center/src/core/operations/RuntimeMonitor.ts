// src/core/operations/RuntimeMonitor.ts


export interface RuntimeSnapshot {


    runtimeId:string;


    status:

        | "running"

        | "paused"

        | "stopped";


    activeCommands:number;


    lastActivity:number;


}




class RuntimeMonitorService {



    private snapshot:RuntimeSnapshot = {



        runtimeId:

            "MYSTICOS-RUNTIME",



        status:

            "running",



        activeCommands:

            0,



        lastActivity:

            Date.now(),


    };





    getSnapshot(){


        return {


            ...this.snapshot,


        };


    }





    updateActivity(){


        this.snapshot = {


            ...this.snapshot,


            lastActivity:

                Date.now(),



        };


    }






    setActiveCommands(

        count:number

    ){


        this.snapshot = {


            ...this.snapshot,


            activeCommands:

                count,


        };


    }





    setStatus(

        status:RuntimeSnapshot["status"]

    ){


        this.snapshot = {


            ...this.snapshot,


            status,


        };


    }



}




export const runtimeMonitor =

new RuntimeMonitorService();