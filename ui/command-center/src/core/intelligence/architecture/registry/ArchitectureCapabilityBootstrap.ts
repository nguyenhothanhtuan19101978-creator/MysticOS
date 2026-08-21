import {
 ArchitectureCapabilityRegistry
}
from "./ArchitectureCapabilityRegistry";


export function bootstrapArchitectureMemory(

 registry:ArchitectureCapabilityRegistry

){


registry.register({

name:
"Mystic Eye Runtime Observation",

owner:
"Mystic Eyes",

location:
"src/core/intelligence/eye/runtime",

tags:[
"observation",
"runtime",
"eye"
]

});



registry.register({

name:
"Architecture Awareness",

owner:
"Mystic Brain",

location:
"src/core/intelligence/code-vision",

tags:[
"architecture",
"jsx",
"analysis"
]

});


}