export interface ComponentNode {

    name:string;

    file:string;

    children:string[];

}


export class ComponentRelationshipGraph {


    private nodes:
        Map<string,ComponentNode>
        =
        new Map();



    registerComponent(

        node:ComponentNode

    ){

        this.nodes.set(
            node.name,
            node
        );

    }



    connect(

        parent:string,

        child:string

    ){

        const node =
            this.nodes.get(parent);


        if(!node)
            return;


        if(
            !node.children.includes(child)
        ){

            node.children.push(child);

        }

    }




    getComponent(

        name:string

    ){

        return this.nodes.get(name);

    }




    getAll(){

        return [
            ...this.nodes.values()
        ];

    }




    size(){

        return this.nodes.size;

    }


}