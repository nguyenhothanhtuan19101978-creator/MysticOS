/**
 * MysticOS Architecture Analyzer
 *
 * LayerValidator v4
 *
 * Evidence-based architecture model.
 *
 * Layers:
 *
 * composition
 * foundation
 * core
 * intelligence
 * application
 * presentation-composition
 * presentation
 *
 */


import {
    ImportGraph
} from "./ImportGraph";



export interface LayerDefinition {

    name:string;

    level:number;

    paths:string[];

}



export interface LayerViolation {

    from:string;

    to:string;

    fromLayer:string;

    toLayer:string;

}



export interface LayerReport {

    violations:LayerViolation[];

}



export class LayerValidator {


    private graph:ImportGraph;


    private layers:LayerDefinition[];




    constructor(
        graph:ImportGraph
    ){


        this.graph = graph;



        /*
         * Order matters.
         *
         * Specific boundaries first.
         */

        this.layers =
        [

            {
                name:
                "composition",

                level:
                99,

                paths:
                [
                    "src/core/kernel/Bootstrap",
                    "src/core/runtime/register",
                    "src/main"
                ]
            },


            {
                name:
                "foundation",

                level:
                0,

                paths:
                [
                    "src/core/kernel"
                ]
            },


            {
                name:
                "core",

                level:
                1,

                paths:
                [
                    "src/core/runtime",
                    "src/core/services"
                ]
            },


            {
                name:
                "intelligence",

                level:
                2,

                paths:
                [
                    "src/core/ai",
                    "src/core/intelligence"
                ]
            },


            {
                name:
                "application",

                level:
                3,

                paths:
                [
                    "src/world",
                    "src/space"
                ]
            },


            {
                name:
                "presentation-composition",

                level:
                4,

                paths:
                [
                    "src/scenes"
                ]
            },


            {
                name:
                "presentation",

                level:
                5,

                paths:
                [
                    "src/layout",
                    "src/components",
                    "src/App"
                ]
            }

        ];

    }





    validate():
    LayerReport {


        const violations:
        LayerViolation[] =
        [];



        for(
            const node of this.graph.getNodes()
        ){


            const fromLayer =
                this.detectLayer(
                    node.id
                );



            if(
                !fromLayer
            ){

                continue;

            }



            for(
                const dependency of node.imports
            ){


                const toLayer =
                    this.detectLayer(
                        dependency
                    );



                if(
                    !toLayer
                ){

                    continue;

                }



                if(
                    this.isViolation(
                        fromLayer,
                        toLayer
                    )
                ){


                    violations.push({

                        from:
                            node.id,

                        to:
                            dependency,

                        fromLayer:
                            fromLayer.name,

                        toLayer:
                            toLayer.name

                    });

                }

            }

        }



        return {

            violations

        };

    }





    private detectLayer(
        file:string
    ):
    LayerDefinition|null {


        const normalized =
            file
            .replace(
                /\\/g,
                "/"
            )
            .toLowerCase();



        for(
            const layer of this.layers
        ){


            for(
                const path of layer.paths
            ){


                if(
                    normalized.includes(
                        path.toLowerCase()
                    )
                ){

                    return layer;

                }

            }

        }



        return null;

    }






    private isViolation(
        from:LayerDefinition,
        to:LayerDefinition
    ):
    boolean {


        /*
         * Composition can orchestrate.
         */

        if(
            from.name === "composition"
        ){

            return false;

        }



        /*
         * Same boundary.
         */

        if(
            from.name === to.name
        ){

            return false;

        }



        /*
         * Presentation composition
         * may render presentation.
         */

        if(
            from.name === "presentation-composition"
            &&
            to.name === "presentation"
        ){

            return false;

        }



        /*
         * Lower layer cannot
         * depend upward.
         */

        return (
            from.level < to.level
        );

    }


}