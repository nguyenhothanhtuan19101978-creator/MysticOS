import {
    PerceptionMemoryStore
}
from "./PerceptionMemoryStore";


import {
    TemporalEvidenceMemoryService
}
from "./TemporalEvidenceMemoryService";





const perceptionMemoryStore =
    new PerceptionMemoryStore();





export const temporalEvidenceMemoryService =
    new TemporalEvidenceMemoryService(
        perceptionMemoryStore
    );







export function StartTemporalEvidenceMemory(){


    console.log(

        "🧠 Mystic Eye Temporal Evidence Memory ONLINE"

    );


}
