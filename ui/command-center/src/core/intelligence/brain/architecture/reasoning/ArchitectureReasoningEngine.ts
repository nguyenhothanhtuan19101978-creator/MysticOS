/**
 * MCK-BRAIN-ARCH-001.3
 *
 * Architecture Reasoning Engine
 */


import { ArchitectureRootCauseAnalyzer } from "./ArchitectureRootCauseAnalyzer";
import type { RootCauseEvidence } from "./RootCauseEvidence";



export class ArchitectureReasoningEngine {



private analyzer =

new ArchitectureRootCauseAnalyzer();





reason(

pattern:string,

evidence:RootCauseEvidence[]

)
{


return {


 pattern,


 rootCause:

 this.analyzer.analyze(

  evidence

 )

};


}


}
