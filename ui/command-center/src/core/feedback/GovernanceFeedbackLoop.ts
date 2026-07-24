// src/core/feedback/GovernanceFeedbackLoop.ts


import {

    FeedbackCollector

}

from "./FeedbackCollector";


import {

    FeedbackAnalyzer

}

from "./FeedbackAnalyzer";


import type {

    Feedback

}

from "./Feedback";





export class GovernanceFeedbackLoop {



private collector:

FeedbackCollector;



private analyzer:

FeedbackAnalyzer;





constructor(){


    this.collector =

        new FeedbackCollector();



    this.analyzer =

        new FeedbackAnalyzer();



}





receive(

    feedback:Feedback

){


    this.collector.collect(

        feedback

    );


}





evaluate(){



    return this.analyzer.analyze(

        this.collector.all()

    );


}





feedbacks(){

    return this.collector.all();

}



}