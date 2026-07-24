// src/core/learning/KnowledgeUpdater.ts


import type {

    Lesson

}

from "./Lesson";





export class KnowledgeUpdater {



private lessons:

Lesson[]

=

[];





update(

    lesson:Lesson

){


    this.lessons.push(

        lesson

    );


}





all(){

    return [

        ...this.lessons

    ];

}



}