import type {

TempleInteractionOrchestratorRequest,

TempleInteractionOrchestratorResult

}

from "./TempleInteractionIntelligenceOrchestratorContract";



import {

templeInteractionCommandCenter

}

from "../command-center/TempleInteractionCommandCenter";



import {

templeInteractionStateSynchronization

}

from "../synchronization/TempleInteractionStateSynchronization";



import {

templeInteractionIntentMemoryIntelligence

}

from "../intelligence/TempleInteractionIntentMemoryIntelligence";



import {

templeInteractionVisualFeedbackBinding

}

from "../visual/TempleInteractionVisualFeedbackBinding";




class TempleInteractionIntelligenceOrchestrator {



execute(

request:
TempleInteractionOrchestratorRequest

):

TempleInteractionOrchestratorResult {



const commandResult =

templeInteractionCommandCenter.execute({

surfaceId:

request.surfaceId,

command:

request.command

});





const intent =

templeInteractionIntentMemoryIntelligence.analyze(

request.surfaceId,

request.command

);





templeInteractionStateSynchronization.update(

request.surfaceId,

(
    ["IDLE", "FOCUS", "ACTIVE", "SELECTED"] as const
).find((state) => state === commandResult.state) ?? "IDLE"

);





const visual =

templeInteractionVisualFeedbackBinding.bind(

request.surfaceId,

commandResult.state

);





return {

surfaceId:

request.surfaceId,


state:

commandResult.state,


intent:

intent.intent,


synchronized:

true,


visualBound: Boolean(visual)

};



}



}



export const templeInteractionIntelligenceOrchestrator =

new TempleInteractionIntelligenceOrchestrator();
