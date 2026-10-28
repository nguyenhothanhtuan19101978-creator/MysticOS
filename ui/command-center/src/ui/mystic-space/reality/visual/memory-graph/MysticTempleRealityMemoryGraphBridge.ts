import {

    MysticTempleRealityMemoryGraphRuntime

} from "./MysticTempleRealityMemoryGraphRuntime";



export class MysticTempleRealityMemoryGraphBridge {



    private runtime =
        new MysticTempleRealityMemoryGraphRuntime();



    captureEvolution(

        realityId:
        string,


        proposal:
        string

    ){


        const nodeId =
            crypto.randomUUID();



        this.runtime.remember({

            id:
            nodeId,


            realityId,


            type:
            "EVOLUTION",


            content:
            proposal,


            timestamp:
            Date.now()

        });



        return nodeId;

    }

}