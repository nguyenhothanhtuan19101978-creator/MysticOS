// src/core/security/events/SecurityEventRegistry.ts

import type {
    SecurityEventRecord
}
from "./SecurityEventTypes";



export type SecurityEventListener =

    (
        event:SecurityEventRecord
    ) => void;




export class SecurityEventRegistry {



    private events:

        SecurityEventRecord[] = [];



    private listeners:

        SecurityEventListener[] = [];





    record(

        event:SecurityEventRecord

    ):void {


        this.events.push(event);



        for(const listener of this.listeners){

            listener(event);

        }


    }







    subscribe(

        listener:SecurityEventListener

    ):()=>void {


        this.listeners.push(listener);



        return ()=>{


            this.listeners =

                this.listeners.filter(

                    item => item !== listener

                );


        };


    }







    getAll():

        SecurityEventRecord[] {


        return [

            ...this.events

        ];


    }







    findByIdentity(

        identityId:string

    ):

        SecurityEventRecord[] {


        return this.events.filter(

            event =>

                event.identityId === identityId

        );


    }


}






export const securityEventRegistry =

    new SecurityEventRegistry();
