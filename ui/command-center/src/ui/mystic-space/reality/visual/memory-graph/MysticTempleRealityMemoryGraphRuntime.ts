import {

    MysticTempleRealityMemoryGraphStore

} from "./MysticTempleRealityMemoryGraphStore";


import type {

    MysticTempleRealityMemoryNode

} from "./MysticTempleRealityMemoryGraphContract";



export class MysticTempleRealityMemoryGraphRuntime {



    private store =
        new MysticTempleRealityMemoryGraphStore();



    remember(

        node:
        MysticTempleRealityMemoryNode

    ){

        return this.store.addNode(
            node
        );

    }



    link(

        from:
        string,


        to:
        string,


        relation:
        "CAUSED_BY"
        | "EVOLVED_FROM"
        | "APPROVED_BY"
        | "RESULTED_IN"

    ){

        return this.store.connect({

            from,

            to,

            relation,

            timestamp:
            Date.now()

        });

    }



    inspect(

        realityId:
        string

    ){

        return {

            nodes:
            this.store.getNodes(
                realityId
            ),


            edges:
            this.store.getEdges()

        };

    }


}