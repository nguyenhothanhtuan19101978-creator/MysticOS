import type { JSXSemanticTree } from "./JSXSemanticTree";


import type { JSXSemanticNode } from "./JSXSemanticNode";


import type { JSXSemanticDependency, JSXSemanticDependencyType } from "./JSXSemanticDependency";
import { createJSXSemanticDependency } from "./JSXSemanticDependency";


import type { JSXSemanticDependencyContext } from "./JSXSemanticDependencyContext";
import { createJSXSemanticDependencyContext } from "./JSXSemanticDependencyContext";



export interface JSXSemanticDependencyAnalysis {

    readonly tree:
        JSXSemanticTree;


    readonly context:
        JSXSemanticDependencyContext;


    readonly dependencies:
        readonly JSXSemanticDependency[];


    readonly valid:boolean;

}



function isElement(
    node:JSXSemanticNode,
)
{
    return (
        node.type==="ELEMENT" ||
        node.type==="SELF_CLOSING_ELEMENT"
    );
}



function classify(
    name:string,
    value:string,
)
:
JSXSemanticDependencyType
{

    if(
        name.startsWith("on")
    )
    {
        return "EVENT_DEPENDENCY";
    }


    if(
        value.includes("set")
    )
    {
        return "STATE_DEPENDENCY";
    }


    if(
        value.includes("handle")
    )
    {
        return "CALLBACK_DEPENDENCY";
    }


    if(
        value.startsWith("{")
    )
    {
        return "EXPRESSION_DEPENDENCY";
    }


    return "PROP_DEPENDENCY";

}



export class JSXSemanticDependencyAnalyzer {


    analyze(
        tree:JSXSemanticTree,
    )
    :
    JSXSemanticDependencyAnalysis
    {


        const dependencies:
            JSXSemanticDependency[]=[];


        const nodes =
            Object.values(tree.nodes);



        for(
            const node of nodes
        )
        {


            if(
                !isElement(node)
            )
            {
                continue;
            }



            for(
                const attribute of node.attributes
            )
            {


                if(
                    attribute.value===null
                )
                {
                    continue;
                }



                dependencies.push(

                    createJSXSemanticDependency(

                        classify(
                            attribute.name,
                            attribute.value,
                        ),

                        node.id,

                        node.id,

                        tree.file,

                        "jsx-dependency",

                        {

                            prop:
                                attribute.name,

                            value:
                                attribute.value,

                        },

                    )

                );

            }

        }



        const context:
            JSXSemanticDependencyContext =
            createJSXSemanticDependencyContext(
                tree.file,
                dependencies,
            );



        return Object.freeze({

            tree,

            context,

            dependencies:Object.freeze([
                ...dependencies,
            ]),

            valid:
                dependencies.every(
                    d =>
                        !!d.id
                ),

        });


    }


}


