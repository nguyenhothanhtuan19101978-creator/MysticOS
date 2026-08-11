import { describe, expect, it } from "vitest";


import {
    MysticOSCivilizationScene
}
from "../MysticOSCivilizationScene";


describe(
    "MCK-CIV-VIS-003.3 Civilization Scene Composition",
    () => {


        it(
            "should compose MysticOS civilization scene",
            () => {


                const scene =
                    new MysticOSCivilizationScene();



                const result =
                    scene.compose();



                expect(
                    result.sceneId
                )
                .toBe(
                    "mysticos-civilization-main-scene"
                );


                expect(
                    result.status
                )
                .toBe(
                    "COMPOSED"
                );


                expect(
                    result.temple
                )
                .toBe(
                    "MYSTIC_TEMPLE_CORE"
                );


            }
        );


    }
);
