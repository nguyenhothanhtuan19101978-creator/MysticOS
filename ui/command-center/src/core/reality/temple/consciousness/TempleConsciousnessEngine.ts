
import {
TempleMemoryStore
}
from "./TempleMemoryStore";


import {
TempleExperienceEncoder
}
from "./TempleExperienceEncoder";


import {
TempleMemoryPatternEngine
}
from "./TempleMemoryPatternEngine";



export class TempleConsciousnessEngine {



private memory:
TempleMemoryStore;


private encoder:
TempleExperienceEncoder;


private pattern:
TempleMemoryPatternEngine;



constructor(){


this.memory =
new TempleMemoryStore();


this.encoder =
new TempleExperienceEncoder();


this.pattern =
new TempleMemoryPatternEngine();


}



experience(
event:any
){


const record =
this.encoder.encode(event);



this.memory.remember(
record
);



return this.pattern.analyze(
this.memory.recall()
);


}


}

