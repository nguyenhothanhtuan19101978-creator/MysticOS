import type {

    MysticTempleRealityMemoryNode,

    MysticTempleRealityMemoryEdge

} from "./MysticTempleRealityMemoryGraphContract";



export class MysticTempleRealityMemoryGraphStore {


    private nodes:
    MysticTempleRealityMemoryNode[] = [];


    private edges:
    MysticTempleRealityMemoryEdge[] = [];



    addNode(

        node:
        MysticTempleRealityMemoryNode

    ){

        this.nodes.push(node);

        return node;

    }



    connect(

        edge:
        MysticTempleRealityMemoryEdge

    ){

        this.edges.push(edge);

        return edge;

    }



    getNodes(

        realityId:
        string

    ){

        return this.nodes.filter(

            node =>
            node.realityId === realityId

        );

    }



    getEdges(){

        return [
            ...this.edges
        ];

    }

}