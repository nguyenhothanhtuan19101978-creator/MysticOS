/**
 * Mystic Eye Learning Pattern Analyzer
 *
 * MXA-EYE-002.A.3
 *
 * Responsibility:
 * Detect recurring lesson patterns.
 *
 * No decision authority.
 */


export class LearningPatternAnalyzer {


    analyze(
        lessons:any[]
    ){


        const categories:any = {};



        for(
            const item of lessons
        ){


            const category =
                item.lesson?.category;



            if(
                category
            ){

                categories[category] =
                    (categories[category] || 0) + 1;

            }


        }



        const patterns =

            Object.entries(categories)
            .map(
                ([category,count])=>({

                    category,

                    frequency:
                        count,

                    signal:
                        "RECURRING_LEARNING_AREA"

                })
            );



        return {


            source:
                "MYSTIC_LEARNING_PATTERN_ANALYZER",


            status:
                "ANALYZED",


            totalLessons:
                lessons.length,


            patterns


        };


    }


}
