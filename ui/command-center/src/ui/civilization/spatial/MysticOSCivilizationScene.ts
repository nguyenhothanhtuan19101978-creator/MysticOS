import type {
    CivilizationSceneComposition
}
from "./CivilizationSceneComposition";


export class MysticOSCivilizationScene {


    compose():

        CivilizationSceneComposition {


        return {


            sceneId:
                "mysticos-civilization-main-scene",


            temple:
                "MYSTIC_TEMPLE_CORE",


            aura:
                "CIVILIZATION_AURA_FIELD",


            intelligence:
                "LIVING_INTELLIGENCE_NODES",


            status:
                "COMPOSED"


        };

    }

}
