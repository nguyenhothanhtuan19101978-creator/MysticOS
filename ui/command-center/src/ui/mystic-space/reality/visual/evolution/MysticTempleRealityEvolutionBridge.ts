import {

    MysticTempleRealityEvolutionRuntime

} from "./MysticTempleRealityEvolutionRuntime";



export class MysticTempleRealityEvolutionBridge {


    private runtime =
        new MysticTempleRealityEvolutionRuntime();



    evolve(

        realityId:
        string,


        history:
        Array<{

            status:
            string;

        }>

    ){


        return this.runtime.evaluate({

            realityId,


            evidenceCount:
            history.length,


            successfulActions:
            history.filter(

                item =>
                item.status === "SUCCESS"

            ).length,


            rejectedActions:
            history.filter(

                item =>
                item.status === "REJECTED"

            ).length

        });


    }


}