import {

    ConstitutionKnowledgeGraphEngine

} from "../graph/ConstitutionKnowledgeGraphEngine";



import type {

    ConstitutionKnowledgeQueryRequest,

    ConstitutionKnowledgeContextResult

} from "./ConstitutionKnowledgeQueryContract";



export class ConstitutionKnowledgeContextQueryEngine {



    private readonly graph:

        ConstitutionKnowledgeGraphEngine;



    constructor(

        graph:

            ConstitutionKnowledgeGraphEngine

    ){


        this.graph =

            graph;

    }





    query(

        request:

            ConstitutionKnowledgeQueryRequest

    ):

        ConstitutionKnowledgeContextResult {



        const relationships =

            this.graph.findByEntity(

                request.entityId

            );





        const relatedEntities =

            relationships.map(

                item =>

                    item.sourceEntityId === request.entityId

                        ? item.targetEntityId

                        : item.sourceEntityId

            );





        return {


            entityId:

                request.entityId,


            relatedEntities,


            relationshipCount:

                relationships.length,


            generatedAt:

                Date.now()

        };

    }

}