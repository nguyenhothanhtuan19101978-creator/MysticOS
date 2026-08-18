import type {
    SourceFileContext
}
from "./SourceFileContext";


import type {
    CodeReadingSession
}
from "./CodeReadingSession";



export class SourceCodeReader {



    read(
        context:SourceFileContext
    ):CodeReadingSession {



        const symbols = [];



        const lines =
            context.content.split("\n");



        lines.forEach(
            (line,index)=>{


                if(
                    line.includes("import")
                ){

                    symbols.push({

                        name:
                        line.trim(),

                        type:
                        "IMPORT",

                        location:
                        index + 1

                    });

                }



                if(
                    line.includes("export function")
                ){

                    symbols.push({

                        name:
                        line.trim(),

                        type:
                        "COMPONENT",

                        location:
                        index + 1

                    });

                }


            }
        );



        return {


            file:
            context.filePath,


            symbols,


            meaning:{


                role:
                context.content.includes(
                    "Canvas"
                )

                ?

                "RUNTIME"

                :

                "UI",



                description:
                "Source perception completed",


                confidence:
                85


            },


            warnings:[]

        };


    }


}