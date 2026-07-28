// src/ui/temple/runtime/RuntimeStatusAdapter.ts


import type {

    TempleRuntimeState

} from "./TempleRuntimeState";





export class RuntimeStatusAdapter {



    create(

        roomId:string,

        status:string,

        activity:string

    ):TempleRuntimeState {



        return {


            roomId,


            status,


            activity,


            lastSync:

                Date.now()


        };


    }


}