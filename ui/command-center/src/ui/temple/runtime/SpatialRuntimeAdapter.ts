import type {
    TempleRuntimeState
} from "./TempleRuntimeState";


import {
    templeRuntime
} from "./defaultRuntime";



export interface SpatialRuntimeView {


    roomId:
        string;


    status:
        string;


    activity:
        string;


    lastSync:
        number;


}



export class SpatialRuntimeAdapter {



    getAll():

        TempleRuntimeState[] {


        return templeRuntime.all();

    }



    getViewAll():

        SpatialRuntimeView[] {


        return this.getAll().map(

            state => ({

                roomId:
                    state.roomId,


                status:
                    state.status,


                activity:
                    state.activity,


                lastSync:
                    state.lastSync

            })

        );

    }



}