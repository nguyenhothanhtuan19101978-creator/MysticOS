/**
 * Mystic Intelligence Framework (MIF)
 *
 * IntelligenceRegistry
 *
 * Stores and resolves Intelligence Stages.
 *
 * MCK-009
 */


import type {
    IntelligenceStage
} from "../contracts/IntelligenceStage";





export class IntelligenceRegistry {


    private readonly stages:
        Map<string, IntelligenceStage>;





    constructor(){

        this.stages =
            new Map();

    }







    register(
        stage: IntelligenceStage
    ):
    void {


        this.stages.set(

            stage.id,

            stage

        );

    }







    resolve(
        id:string
    ):
    IntelligenceStage | undefined {


        return this.stages.get(
            id
        );

    }







    list():
    IntelligenceStage[] {


        return Array.from(
            this.stages.values()
        );

    }







    has(
        id:string
    ):
    boolean {


        return this.stages.has(
            id
        );

    }


}