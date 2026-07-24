// src/core/spatial/SpatialService.ts


import {
    spatialNavigator
} from "./SpatialNavigator";



export class SpatialService {


    private history: string[];



    constructor(){

        this.history = [];

    }



    getCurrentSpace(): string {


        if(
            this.history.length === 0
        ){

            return "founder-sanctum";

        }


        return this.history[
            this.history.length - 1
        ];

    }




    moveTo(
        target:string
    ):boolean {


        const current =
            this.getCurrentSpace();



        const success =
            spatialNavigator.travel(
                current,
                target
            );



        if(success){

            this.history.push(
                target
            );

        }



        return success;


    }




    travel(
        target:string
    ):boolean {


        return this.moveTo(
            target
        );


    }





    getHistory():string[]{


        return this.history;


    }


}



export const spatialService =
    new SpatialService();