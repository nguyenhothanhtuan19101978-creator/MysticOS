import type {
    MysticEyeSignal
}
from "../MysticEyeObservationGateway";


export interface TemporalObservation {

    signal:
        MysticEyeSignal;


    timestamp:
        number;


    state:
        string;

}



export class TemporalTimelineBuffer {


    private timeline:
        TemporalObservation[] = [];



    add(
        observation:TemporalObservation
    ):void {


        this.timeline.push(
            observation
        );



        if(
            this.timeline.length > 100
        ){

            this.timeline.shift();

        }


    }





    getTimeline():
        TemporalObservation[] {


        return [
            ...this.timeline
        ];


    }





    clear():void {


        this.timeline = [];


    }





    count():number {


        return this.timeline.length;


    }


}
