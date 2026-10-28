export interface KnowledgeNode {

    id: string;

    type: string;

    data: unknown;

}


export class KnowledgeNodeManager {


    private nodes: KnowledgeNode[] = [];


    create(
        type: string,
        data: unknown
    ): KnowledgeNode {


        const node = {

            id: crypto.randomUUID(),

            type,

            data

        };


        this.nodes.push(node);

        return node;

    }


    getNodes() {

        return this.nodes;

    }


}
