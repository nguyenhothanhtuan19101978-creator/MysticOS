import {
    ClassifiedRuntimeFile
} from "./RuntimeClassifier";


import {
    RuntimeUnknownInsight
} from "./RuntimeUnknownAnalyzer";





export class RuntimeFusionEngine {





    fuse(

        files:ClassifiedRuntimeFile[],

        insights:RuntimeUnknownInsight[]

    ):ClassifiedRuntimeFile[] {




        const normalize = (

            value:string

        ) =>

            value

                .replace(/\\/g,"/")

                .toLowerCase();







        const insightMap =

            new Map<string, RuntimeUnknownInsight>();







        for(

            const insight of insights

        ){

            insightMap.set(

                normalize(

                    insight.file

                ),

                insight

            );

        }








        return files.map(

            file => {



                if(

                    file.domain !== "unknown"

                ){

                    return file;

                }







                const candidates = [


                    file.file.filePath,


                    file.file.relativePath,


                    file.file.path,


                    file.file.name



                ]

                .filter(Boolean)

                .map(

                    value =>

                    normalize(

                        value as string

                    )

                );








                const insight =

                    candidates

                        .map(

                            key =>

                            insightMap.get(key)

                        )

                        .find(Boolean);









                if(

                    !insight

                ){

                    return file;

                }








                if(

                    insight.suggestedDomain === "unknown"

                    ||

                    insight.confidence < 0.7

                ){

                    return file;

                }









                return {


                    ...file,


                    domain:

                        insight.suggestedDomain as any,



                    confidence:

                        insight.confidence,



                    reason:

                        insight.reason,



                    priority:

                        30



                };



            }

        );



    }





}