import {

CollaborationAgentRuntime

}

from "../../src/core/reality/collaboration-realm/agent-runtime";





const runtime=

new CollaborationAgentRuntime();





runtime.emit({


id:"event-001",


type:"ARTIFACT_CREATED",


payload:{


name:

"Guardian Evidence"


},


createdAt:

new Date()

.toISOString()



});





runtime.emit({


id:"event-002",


type:"ARTIFACT_OBSERVED",


payload:{


observer:

"MYSTIC_EYE"


},


createdAt:

new Date()

.toISOString()



});







console.log(

JSON.stringify(

runtime.run(),

null,

2

)

);