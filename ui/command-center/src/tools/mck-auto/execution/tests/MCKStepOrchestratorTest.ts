import {
    MCKStepOrchestrator
} from "../MCKStepOrchestrator";



export class MCKStepOrchestratorTest {


    run(){


        const orchestrator =
            new MCKStepOrchestrator();



        const results =
            orchestrator.execute([


                {


                    id:
                        "STEP-001",


                    name:
                        "Validate Architecture",


                    execute(){

                        return true;

                    }

                },


                {


                    id:
                        "STEP-002",


                    name:
                        "Generate Evidence",


                    execute(){

                        return true;

                    }

                }


            ]);



        return {


            success:
                results.every(

                    result =>
                        result.success

                ),



            steps:
                results.length


        };

    }

}