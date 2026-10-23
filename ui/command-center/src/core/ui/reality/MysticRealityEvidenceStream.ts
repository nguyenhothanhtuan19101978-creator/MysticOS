// src/core/ui/reality/MysticRealityEvidenceStream.ts


import type {
    MysticRealityEvidenceContract
} from "./MysticRealityEvidenceContract";



type EvidenceListener = (

    evidence:

        MysticRealityEvidenceContract

)=>void;




export class MysticRealityEvidenceStream {



    private listeners:

        EvidenceListener[] = [];




    publish(

        evidence:

            MysticRealityEvidenceContract

    ){


        for(

            const listener

            of this.listeners

        ){

            listener(

                evidence

            );

        }


    }





    subscribe(

        listener:

            EvidenceListener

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



}