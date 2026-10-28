import { KnowledgeNodeManager }
from "./KnowledgeNodeManager";

import { KnowledgeRelationEngine }
from "./KnowledgeRelationEngine";

import { SemanticContextMapper }
from "./SemanticContextMapper";


export class ContextKnowledgeGraph {


    private nodes =
        new KnowledgeNodeManager();


    private relations =
        new KnowledgeRelationEngine();


    private mapper =
        new SemanticContextMapper();



    addContext(context: unknown) {


        const semantic =
            this.mapper.map(context);


        const node =
            this.nodes.create(
                "context",
                semantic
            );


        return node;

    }



    connect(
        from: string,
        to: string,
        relation: string
    ) {


        this.relations.connect({

            from,

            to,

            relation

        });

    }


    snapshot() {

        return {

            nodes:
                this.nodes.getNodes(),

            relations:
                this.relations.getRelations()

        };

    }


}
