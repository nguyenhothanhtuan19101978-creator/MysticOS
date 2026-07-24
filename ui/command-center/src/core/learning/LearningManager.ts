// src/core/learning/LearningManager.ts


import type {

    Experience

}

from "./Experience";



import {

    ReflectionEngine

}

from "./ReflectionEngine";





class LearningManager {



private experiences:

Experience[]

=

[];





private reflection:

ReflectionEngine;





constructor(){


    this.reflection =

        new ReflectionEngine();


}





record(

    experience:Experience

){


    this.experiences.push(

        experience

    );


}





learn(

    entityId:string

){


    const data =

        this.experiences.filter(

            e =>

            e.entityId === entityId

        );





    return this.reflection.analyze(

        data

    );


}





all(){


    return [

        ...this.experiences

    ];


}



}





export const learningManager =

new LearningManager();