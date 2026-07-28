// src/ui/temple/council/defaultCouncil.ts


import {

    DebateEngine

} from "./DebateEngine";


import {

    ConsensusEngine

} from "./ConsensusEngine";


import {

    DecisionFusion

} from "./DecisionFusion";


import {

    CouncilMemory

} from "./CouncilMemory";


import {

    CouncilRuntime

} from "./CouncilRuntime";





export const debateEngine =

new DebateEngine();





export const consensusEngine =

new ConsensusEngine();





export const decisionFusion =

new DecisionFusion();





export const councilMemory =

new CouncilMemory();





export const councilRuntime =

new CouncilRuntime();





const debate =

debateEngine.debate([


    "STRATEGIC_ANALYSIS",


    "SYSTEM_OPTIMIZATION"


]);





const consensus =

consensusEngine.reach(

    debate.opinions

);





export const councilDecision =

decisionFusion.fuse(

    consensus.consensus

);





councilMemory.remember(

    councilDecision.decision

);