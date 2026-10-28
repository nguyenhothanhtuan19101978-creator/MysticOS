import {

    MysticTempleRealityKnowledgeFusionEngine

} from "./MysticTempleRealityKnowledgeFusionEngine";


import type {

    MysticTempleKnowledgeFragment

} from "./MysticTempleRealityKnowledgeFusionContract";



export class MysticTempleRealityKnowledgeFusionRuntime {


    private engine =
        new MysticTempleRealityKnowledgeFusionEngine();



    process(

        fragment:
        MysticTempleKnowledgeFragment

    ){

        return this.engine.fuse(
            fragment
        );

    }

}