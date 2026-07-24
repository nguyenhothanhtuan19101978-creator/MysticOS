// src/core/learning/LearningEngine.ts


import {

    PatternAnalyzer

}

from "./PatternAnalyzer";


import {

    KnowledgeUpdater

}

from "./KnowledgeUpdater";





export class LearningEngine {



private analyzer:

PatternAnalyzer;



private updater:

KnowledgeUpdater;





constructor(){


    this.analyzer =

        new PatternAnalyzer();



    this.updater =

        new KnowledgeUpdater();



}





learn(

    history:any[]

){



    const pattern =

        this.analyzer.analyze(

            history

        );





    const lesson = {


        id:

        crypto.randomUUID(),



        source:

        "council-history",



        pattern:

        JSON.stringify(

            pattern.patterns

        ),



        insight:

        "Generated from decision patterns",



        confidence:

        0.5,



        timestamp:

        Date.now()



    };





    this.updater.update(

        lesson

    );





    return lesson;



}





knowledge(){


    return this.updater.all();


}



}