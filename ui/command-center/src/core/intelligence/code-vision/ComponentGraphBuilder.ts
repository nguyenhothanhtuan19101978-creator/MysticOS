import {

    ComponentRelationshipGraph

}
from "./ComponentRelationshipGraph";



export class ComponentGraphBuilder {


    private graph =
        new ComponentRelationshipGraph();




    build(

        components:
        {
            name:string;
            file:string;
            children?:string[];
        }[]

    ){


        components.forEach(

            component=>{


                this.graph.registerComponent({

                    name:
                    component.name,


                    file:
                    component.file,


                    children:
                    component.children ?? []

                });


            }

        );



        return this.graph;


    }


}