/**
 * MysticOS Council Learning Loop Connector
 *
 * MXA-AUTO-002.B.6
 */


import {
    SelfReviewEngine
}
from "./SelfReviewEngine";


import {
    LessonExtractor
}
from "./LessonExtractor";


import {
    GovernanceMemoryConnector
}
from "../../memory/GovernanceMemoryConnector";



export class LearningLoopConnector {



    process(
        session:any
    ){


        const review =

            new SelfReviewEngine()
                .evaluate(
                    session
                );



        const lesson =

            new LessonExtractor()
                .extract(
                    review
                );



        new GovernanceMemoryConnector()
            .store(
                lesson
            );



        return {


            review,


            lesson,


            status:
                "LEARNING_RECORDED"


        };


    }


}
