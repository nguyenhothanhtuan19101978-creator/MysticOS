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


            file =>


            ({

                file,


                domain:

                    RuntimeSemanticRules.resolve(

                        this.normalize(file)

                    )

            })


        );


    }









    private normalize(

        file:any

    ):NormalizedRuntimeFile {



        return {


            name:

                (

                    file.fileName ??

                    file.name ??

                    ""

                )

                .toLowerCase(),




            path:

                (

                    file.filePath ??

                    file.path ??

                    ""

                )

                .toLowerCase()


        };


    }






}
