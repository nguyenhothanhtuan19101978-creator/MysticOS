/**
 * MysticOS Architecture Intelligence
 *
 * Architecture Event Bus
 *
 * Connects ArchitectureStream
 * with runtime listeners.
 *
 * MCK-019.C.6.6.2.5
 */


import type { ArchitectureEvent } from "./ArchitectureEvent";
import {
    ArchitectureStream
} from "./ArchitectureStream";


import {
    ArchitectureRuntimeListener
} from "./ArchitectureRuntimeListener";



import {
    ArchitectureRuntimeStore
} from "./ArchitectureRuntimeStore";


import {
    ArchitectureService
} from "./ArchitectureService";







export class ArchitectureEventBus {



    private stream:
    ArchitectureStream;



    private listener:
    ArchitectureRuntimeListener;







    constructor(){


        const store =
            new ArchitectureRuntimeStore();



        const service =
            new ArchitectureService();




        this.stream =
            new ArchitectureStream();




        this.listener =
            new ArchitectureRuntimeListener(
                store,
                service
            );




        this.stream.subscribe(

            event =>

                this.listener.handle(
                    event
                )

        );


    }







    emit(
        event: ArchitectureEvent
    ){

        this.stream.publish(
            event
        );

    }







    getStream(){

        return this.stream;

    }


}