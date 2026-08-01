import {
    RuntimeFileNode
} from "./RuntimeScanner";



export interface RuntimeUnknownInsight {


    file:string;


    suggestedDomain:string;


    confidence:number;


    reason:string;


}





export class RuntimeUnknownAnalyzer {



    analyze(
        files:RuntimeFileNode[]
    ):RuntimeUnknownInsight[] {


        return files.map(
            file =>
            {

                const name =
                    (
                        file.fileName ??
                        file.name ??
                        ""
                    )
                    .toLowerCase();



                const path =
                    (
                        file.filePath ??
                        file.path ??
                        ""
                    )
                    .toLowerCase();




                let domain =
                    "unknown";


                let confidence =
                    0;



                let reason =
                    "No semantic signal detected";




                if(
                    name.includes("tick")
                    ||
                    name.includes("loop")
                ){

                    domain =
                        "execution";

                    confidence =
                        0.75;

                    reason =
                        "Runtime execution cycle signal";

                }



                else if(
                    name.includes("type")
                    ||
                    name.includes("contract")
                ){

                    domain =
                        "types";

                    confidence =
                        0.9;

                    reason =
                        "Type definition signal";

                }



                else if(
                    name.includes("status")
                    ||
                    name.includes("state")
                ){

                    domain =
                        "lifecycle";

                    confidence =
                        0.7;

                    reason =
                        "State management signal";

                }



                else if(
                    name.includes("recovery")
                    ||
                    name.includes("healing")
                ){

                    domain =
                        "lifecycle";

                    confidence =
                        0.75;

                    reason =
                        "Recovery lifecycle signal";

                }



                else if(
                    path.includes("runtime")
                ){

                    domain =
                        "runtime-core";

                    confidence =
                        0.4;

                    reason =
                        "Located inside runtime boundary";

                }



                return {

                    file:
                        file.filePath
                        ??
                        file.name
                        ??
                        "unknown",


                    suggestedDomain:
                        domain,


                    confidence,


                    reason


                };


            }

        );


    }



}
