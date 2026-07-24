// src/core/world-memory/CivilizationMemoryEngine.ts


import type {

    MemoryRecord

}

from "./MemoryRecord";


import type {

    ExperienceMemory

}

from "./ExperienceMemory";





export class CivilizationMemoryEngine {



private records:

MemoryRecord[]

=

[];




private experiences:

ExperienceMemory[]

=

[];







remember(

    record:MemoryRecord

){


    this.records.push(record);


}







learn(

    experience:ExperienceMemory

){


    this.experiences.push(experience);


}







history(){


    return this.records;


}







knowledge(){


    return this.experiences;


}



}