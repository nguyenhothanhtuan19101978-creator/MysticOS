export interface ScenarioModel {

    scenario: string;

    probability: number;

}


export class ScenarioModelGenerator {


    generate(
        context: unknown
    ): ScenarioModel {


        return {

            scenario:
                "strategic-future-scenario",

            probability:
                0.5

        };

    }


}
