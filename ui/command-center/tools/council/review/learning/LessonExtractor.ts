/**
 * MysticOS Lesson Extractor
 *
 * MXA-AUTO-002.B.6
 */


export class LessonExtractor {


    extract(
        review:any
    ){


        return {


            memoryType:
                "COUNCIL_OPERATION_LESSON",


            lessons:
                review.lessons,


            improvementTargets:
                review.weaknesses,


            source:
                "SELF_REVIEW"


        };


    }


}
