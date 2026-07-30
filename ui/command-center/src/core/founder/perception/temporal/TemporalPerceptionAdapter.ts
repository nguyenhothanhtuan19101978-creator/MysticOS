import type {
    MysticEyeSignal
}
from "../MysticEyeObservationGateway";


import {
    MysticEyeUnifiedPerceptionHub
}
from "../MysticEyeUnifiedPerceptionHub";


import {
    TemporalTimelineBuffer
}
from "./TemporalTimelineBuffer";



export class TemporalPerceptionAdapter {


    private buffer:
        TemporalTimelineBuffer;



    constructor(
        hub:MysticEyeUnifiedPerceptionHub
    ){


        this.buffer =
            new TemporalTimelineBuffer();



        hub.subscribe(

            signal =>
                this.capture(signal)

        );


    }




    private capture(
        signal:MysticEyeSignal
    ):void {


        this.buffer.add({

            signal,

            timestamp:
                Date.now(),


            state:
                signal.type

        });


    }





    getTimeline(){

        return this.buffer.getTimeline();

    }




    getBuffer():

        TemporalTimelineBuffer {

        return this.buffer;

    }



}
