/**
 * Mystic Intelligence Framework (MIF)
 *
 * PipelineBuilder
 *
 * Builds IntelligencePipeline
 * from registered stages.
 *
 * MCK-010
 */


import {
    IntelligencePipeline
} from "../pipeline/IntelligencePipeline";


import {
    IntelligenceRegistry
} from "../registry/IntelligenceRegistry";


import type {
    IntelligenceStage
} from "../contracts/IntelligenceStage";





export class PipelineBuilder {


    private readonly registry:
        IntelligenceRegistry;





    constructor(
        registry: IntelligenceRegistry
    ){

        this.registry =
            registry;

    }







    build(
        stageIds:string[]
    ):
    IntelligencePipeline {


        const stages:
            IntelligenceStage[] =
            [];




        for(
            const id of stageIds
        ){


            const stage =
                this.registry.resolve(
                    id
                );



            if(
                !stage
            ){

                throw new Error(

                    `Intelligence Stage not found: ${id}`

                );

            }



            stages.push(
                stage
            );

        }






        return new IntelligencePipeline(
            stages
        );


    }


}