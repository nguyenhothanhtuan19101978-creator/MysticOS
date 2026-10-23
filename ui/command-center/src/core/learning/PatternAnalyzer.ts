// src/core/learning/PatternAnalyzer.ts


export class PatternAnalyzer {



analyze(

    history: { result: unknown }[]

){


    return {


        count:

        history.length,


        patterns:

        history.map(

            item =>

            item.result

        )



    };


}



}
