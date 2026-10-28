// src/ui/temple/TempleDashboard.tsx


import {

    commandExperience

} from "../../core/experience/command/CommandExperience";



import {

    CharacterPanel

} from "./CharacterPanel";



import {

    TempleMap

} from "./TempleMap";



import {

    TempleShell

} from "./components/TempleShell";

import "./styles/temple.css";

import {

    TempleWorld

} from "./spatial/TempleWorld";

import {

    TempleNavigator

} from "./navigation/TempleNavigator";

import {

    MemoryPanel

} from "./memory";



export function TempleDashboard(){



    const temple =

        commandExperience.getCommandView();





    return (



        <TempleShell

            title={
                temple.title
            }

            state={
                temple.state
            }

        ><TempleWorld

    areas={
        temple.areas
    }

/><MemoryPanel


    memoryCount={124}


    lastMemory="Decision execution history"


    learningStatus="STABLE"


/>
<TempleNavigator

    rooms={

        temple.areas.map(

            area=>area.name

        )

    }

/>


            <TempleMap

                areas={
                    temple.areas
                }

            />



            <CharacterPanel

                characters={
                    temple.characters
                }

            />



        </TempleShell>



    );



}