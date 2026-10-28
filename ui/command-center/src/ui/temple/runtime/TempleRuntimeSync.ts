// src/ui/temple/runtime/TempleRuntimeSync.ts


import type {

    TempleRuntimeState

} from "./TempleRuntimeState";



export class TempleRuntimeSync {



    private states:

    TempleRuntimeState[] = [];





    sync(

        state:TempleRuntimeState

    ){


        const index =

        this.states.findIndex(

            item =>

            item.roomId === state.roomId

        );




        if(index >= 0){


            this.states[index] = state;


        }

        else {


            this.states.push(state);


        }


    }





    get(

        roomId:string

    ){


        return this.states.find(

            state =>

            state.roomId === roomId

        );


    }





    all(){


        return this.states;


    }


}