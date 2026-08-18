import type {
    ASTRealityTree
}
from "./ASTRealityTree";


export class ASTSourceReader {



read(
    file:string,
    source:string
):ASTRealityTree{


    const root = {

        type:
        "UNKNOWN" as const,


        name:
        file,


        children:
        [],


        location:
        1

    };



    const lines =
        source.split("\n");



    lines.forEach(
        (
            line,
            index
        )=>{


            if(
                line.includes(
                    "export function"
                )
            ){

                root.children.push({

                    type:
                    "COMPONENT",


                    name:
                    line.trim(),


                    children:[],


                    location:
                    index+1


                });

            }



            if(
                line.includes(
                    "<Canvas"
                )
            ){

                root.children.push({

                    type:
                    "JSX_ELEMENT",


                    name:
                    "Canvas",


                    children:[],


                    location:
                    index+1

                });

            }


        }
    );



    return {


        file,


        root


    };


}


}