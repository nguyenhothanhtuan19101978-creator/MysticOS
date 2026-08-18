/**
 * MCK-BRAIN-ARCH-001.3
 *
 * Architecture Reasoning Engine
 */


import {
 ArchitectureRootCauseAnalyzer
}
from "./ArchitectureRootCauseAnalyzer";



export class ArchitectureReasoningEngine {



private analyzer =

new ArchitectureRootCauseAnalyzer();





reason(

pattern:string,

evidence:any[]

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