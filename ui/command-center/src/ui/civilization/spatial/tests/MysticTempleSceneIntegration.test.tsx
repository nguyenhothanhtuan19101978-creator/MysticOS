import { describe, expect, it } from "vitest";


import {
    MysticTempleSceneBinding
}
from "../MysticTempleSceneBinding";


describe(
    "MCK-CIV-VIS-005 Mystic Temple Spatial Scene Integration",
    () => {


        it(
            "should bind Mystic Temple into civilization scene",
            () => {


                const scene =
                    MysticTempleSceneBinding();



                expect(
                    scene.props["data-testid"]
                )
                .toBe(
                    "mystic-temple-scene-binding"
                );


            }
        );


    }
);
