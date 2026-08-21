// src/core/ui/reality/MysticRealityObservationBus.ts


import type {
    MysticRealityObservationContract
} from "./MysticRealityObservationContract";



type RealityObservationListener = (

    observation: MysticRealityObservationContract

) => void;



export class MysticRealityObservationBus {



    private listeners:

        RealityObservationListener[] = [];




    subscribe(

        listener: RealityObservationListener

    ){


        this.listeners.push(

            listener

        );



        return () => {


            this.listeners =

                this.listeners.filter(

                    item => item !== listener

                );


        };


    }





    publish(

        observation: MysticRealityObservationContract

    ){


        for (

            const listener

            of this.listeners

        ){

            listener(

                observation

            );

        }


    }





    clear(){


        this.listeners = [];


    }



}