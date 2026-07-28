// src/ui/temple/civilization/defaultCivilization.ts


import {

    CivilizationEngine

} from "./CivilizationEngine";


import {

    CultureMemory

} from "./CultureMemory";





export const civilizationEngine =

new CivilizationEngine();





export const cultureMemory =

new CultureMemory();





export const civilization =

civilizationEngine.create(

    "MYSTIC CIVILIZATION"

);





export const culture =

cultureMemory.store(

    "COLLECTIVE INTELLIGENCE EVOLUTION"

);