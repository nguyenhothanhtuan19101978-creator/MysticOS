import {
    ClassifiedRuntimeFile
} from "./RuntimeClassifier";





export interface RuntimeGraphNode {


    id:string;


    fileName:string;


    path:string;


    domain:string;


    confidence:number;


    reason:string;


    priority:number;


}






export interface RuntimeGraph {


    nodes:RuntimeGraphNode[];


    domains:Record<string,number>;


}









export class RuntimeGraphBuilder {




    build(

        files:ClassifiedRuntimeFile[]

    ):RuntimeGraph {



        const nodes =

            files.map(

                item =>

                ({


                    id:

                        item.file.relativePath,



                    fileName:

                        item.file.fileName,



                    path:

                        item.file.relativePath,



                    domain:

                        item.domain,



                    confidence:

                        item.confidence,



                    reason:

                        item.reason,



                    priority:

                        item.priority


                })

            );







        const domains:

        Record<string,number> = {};







        for(

            const node of nodes

        ){


            if(

                !domains[node.domain]

            ){

                domains[node.domain] = 0;

            }



            domains[node.domain]++;


        }







        return {


            nodes,


            domains


        };


    }



}