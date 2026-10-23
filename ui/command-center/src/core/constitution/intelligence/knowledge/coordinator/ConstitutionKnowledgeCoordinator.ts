import {

    ConstitutionKnowledgeGraphEngine

} from "../graph/ConstitutionKnowledgeGraphEngine";



import {

    ConstitutionKnowledgeContextQueryEngine

} from "../query/ConstitutionKnowledgeContextQueryEngine";



import {

    ConstitutionKnowledgeGovernanceBridge

} from "../bridge/ConstitutionKnowledgeGovernanceBridge";



import type {

    ConstitutionKnowledgeCoordinatorRequest,

    ConstitutionKnowledgeCoordinatorResult

} from "./ConstitutionKnowledgeCoordinatorContract";



export class ConstitutionKnowledgeCoordinator {



    private readonly graph:

        ConstitutionKnowledgeGraphEngine;



    private readonly query:

        ConstitutionKnowledgeContextQueryEngine;



    private readonly bridge:

        ConstitutionKnowledgeGovernanceBridge;





    constructor(){


        this.graph =

            new ConstitutionKnowledgeGraphEngine();



        this.query =

            new ConstitutionKnowledgeContextQueryEngine(

                this.graph

            );



        this.bridge =

            new ConstitutionKnowledgeGovernanceBridge();

    }





    execute(

        request:

            ConstitutionKnowledgeCoordinatorRequest

    ):

        ConstitutionKnowledgeCoordinatorResult {



        this.graph.connect({

            relationshipId:

                `REL-${Date.now()}`,


            sourceEntityId:

                request.entityId,


            targetEntityId:

                "CONSTITUTION-RULE-BASE",


            type:

                "ASSOCIATED_WITH",


            confidence:

                0.9,


            createdAt:

                Date.now()

        });





        const context =

            this.query.query({

                entityId:

                    request.entityId,


                depth:

                    1

            });





        const evidence =

            this.bridge.adapt(

                context

            );





        return {


            constitutionId:

                evidence.constitutionId,


            entityId:

                evidence.entityId,


            relationshipCount:

                evidence.relationshipCount,


            governanceEvidenceCreated:

                true,


            generatedAt:

                Date.now()

        };

    }

}