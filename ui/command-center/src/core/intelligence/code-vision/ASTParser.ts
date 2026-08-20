import ts from "typescript";

import type { ASTNode } from "./ASTNode";



export class ASTParser {



    parse(

        file:string,

        source:string

    ):ASTNode[] {


        const result:ASTNode[] = [];


        const sourceFile =

            ts.createSourceFile(

                file,

                source,

                ts.ScriptTarget.Latest,

                true

            );



        sourceFile.forEachChild(

            node=>{


                if(
                    ts.isFunctionDeclaration(node)
                ){

                    result.push({

                        type:"FUNCTION",

                        name:
                        node.name?.text
                        ??
                        "anonymous",

                        file,

                        children:[]

                    });

                }




                if(
                    ts.isImportDeclaration(node)
                ){

                    result.push({

                        type:"IMPORT",

                        name:
                        node.moduleSpecifier
                        .getText(),

                        file,

                        children:[]

                    });


                }


            }

        );



        return result;


    }


}