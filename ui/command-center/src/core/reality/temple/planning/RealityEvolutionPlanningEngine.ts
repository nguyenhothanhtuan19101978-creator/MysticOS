export class RealityEvolutionPlanningEngine {


    createSteps(
        objective:string
    ){

        return [

            `analyze_${objective}`,

            "evaluate_change",

            "request_governance"

        ];

    }


}