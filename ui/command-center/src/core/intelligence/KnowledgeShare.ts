import type {

    IntelligenceSignal

}

from "./IntelligenceSignal";





export class KnowledgeShare {



private signals:

IntelligenceSignal[]

=

[];





publish(

    signal:IntelligenceSignal

){


    this.signals.push(

        signal

    );


}





query(

    topic:string

){


    return this.signals.filter(

        signal =>

        signal.topic === topic

    );


}





all(){

    return [

        ...this.signals

    ];

}



}