import {
    MysticTempleCore
}
from "./MysticTempleCore";


import {
    MysticTemplePresence
}
from "./MysticTemplePresence";


import {
    MysticTempleAtmosphere
}
from "./MysticTempleAtmosphere";


export function MysticTempleExperience() {


    return (

        <main
            data-testid="mystic-temple-experience"
        >

            <MysticTempleCore />

            <MysticTemplePresence />

            <MysticTempleAtmosphere />

        </main>

    );

}
