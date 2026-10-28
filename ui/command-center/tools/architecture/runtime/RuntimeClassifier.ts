import {
    RuntimeFileNode
} from "./RuntimeScanner";


import {
    RuntimeSemanticRules,
    RuntimeDomain
} from "./rules/RuntimeSemanticRules";





export interface ClassifiedRuntimeFile {


    file:RuntimeFileNode;


    domain:RuntimeDomain;


    confidence:number;


    reason:string;


    priority:number;


}





interface NormalizedRuntimeFile {


    name:string;


    path:string;


}





export class RuntimeClassifier {





    classify(

        files:RuntimeFileNode[]

    ):ClassifiedRuntimeFile[] {



        return files.map(


            file => {


                const domain =

                    RuntimeSemanticRules.resolve(

                        this.normalize(file)

                    );





                return {


                    file,



                    domain,



                    confidence:

                        domain === "unknown"

                            ? 0

                            : 1,



                    reason:

                        domain === "unknown"

                            ? "No semantic signal detected"

                            : "Semantic rule matched",



                    priority:

                        domain === "unknown"

                            ? 0

                            : 50


                };


            }


        );


    }









    private normalize(

        file:RuntimeFileNode

    ):NormalizedRuntimeFile {



        return {


            name:

                file.fileName

                    .toLowerCase(),



            path:

                file.relativePath

                    .toLowerCase()



        };


    }





}