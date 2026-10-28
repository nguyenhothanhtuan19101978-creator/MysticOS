$ErrorActionPreference="Stop"

Write-Host ""
Write-Host "=== MCK-SPATIAL-REALITY-017 ==="
Write-Host "Reality Civilization Knowledge Synthesis Layer"
Write-Host ""


$dirs=@(

"src/core/spatial/reality/knowledge-synthesis",
"src/core/spatial/reality/knowledge-synthesis/runtime",
"src/core/spatial/reality/knowledge-synthesis/synthesis",
"src/core/spatial/reality/knowledge-synthesis/governance",
"src/core/spatial/reality/knowledge-synthesis/tests",
"src/ui/mystic-space/intelligence/reality/knowledge",
"tools/dev/evidence"

)


foreach($dir in $dirs){

New-Item `
-ItemType Directory `
-Force `
$dir | Out-Null

}



Write-Host "[1/6] Knowledge Signal"


@'
export interface RealityKnowledgeSignal {


sourceId:string;


civilizationId:string;


knowledgeValue:number;


reliability:number;


timestamp:number;


}
'@ | Set-Content `
"src/core/spatial/reality/knowledge-synthesis/RealityKnowledgeSignal.ts"



@'
export interface RealityKnowledgeInsight {


civilizationId:string;


knowledgeScore:number;


maturity:
| "initial"
| "developing"
| "advanced";


timestamp:number;


}
'@ | Set-Content `
"src/core/spatial/reality/knowledge-synthesis/RealityKnowledgeInsight.ts"



@'
export interface RealityKnowledgeSynthesisState {


civilizationId:string;


signalCount:number;


knowledgeScore:number;


maturity:string;


timestamp:number;


}
'@ | Set-Content `
"src/core/spatial/reality/knowledge-synthesis/RealityKnowledgeSynthesisState.ts"



Write-Host "[2/6] Knowledge Runtime"



@'
import type {
RealityKnowledgeSignal
}
from "../RealityKnowledgeSignal";


export class RealityKnowledgeSynthesisRuntime {


private signals:
RealityKnowledgeSignal[]=[];


ingest(
signal:RealityKnowledgeSignal
){

this.signals.push(signal);

}



evaluate(
civilizationId:string
){


const data =
this.signals.filter(
s=>s.civilizationId===civilizationId
);



const score =
data.length
?
data.reduce(
(sum,item)=>
sum+
(item.knowledgeValue*item.reliability),
0
)/data.length
:
0;



return {


civilizationId,


signalCount:
data.length,


knowledgeScore:
score,


maturity:
score>0.8
?"advanced"
:
score>0.4
?"developing"
:
"initial",


timestamp:
Date.now()


};


}

}
'@ | Set-Content `
"src/core/spatial/reality/knowledge-synthesis/runtime/RealityKnowledgeSynthesisRuntime.ts"



Write-Host "[3/6] Synthesizer"



@'
export class RealityKnowledgeSynthesizer {


static synthesize(
state:any
){


return {


civilizationId:
state.civilizationId,


knowledgeScore:
state.knowledgeScore,


maturity:
state.maturity,


timestamp:
state.timestamp


};


}

}
'@ | Set-Content `
"src/core/spatial/reality/knowledge-synthesis/synthesis/RealityKnowledgeSynthesizer.ts"



Write-Host "[4/6] Governance Boundary"



@'
export class RealityKnowledgeSynthesisBoundary {


static validate(
insight:any
){


return {


approved:false,


requiresGovernance:true,


reason:
"knowledge synthesis requires validation",


insight

};


}

}
'@ | Set-Content `
"src/core/spatial/reality/knowledge-synthesis/governance/RealityKnowledgeSynthesisBoundary.ts"



Write-Host "[5/6] UI Surface"



@'
export interface RealityKnowledgeSynthesisSurfaceState {


civilizationId:string;


knowledgeScore:number;


maturity:string;


visible:boolean;


}
'@ | Set-Content `
"src/ui/mystic-space/intelligence/reality/knowledge/RealityKnowledgeSynthesisSurfaceState.ts"



Write-Host "[6/6] Evidence"



@"
{
 "mck":"MCK-SPATIAL-REALITY-017",
 "name":"Reality Civilization Knowledge Synthesis Layer",
 "status":"implemented"
}
"@ | Set-Content `
"tools/dev/evidence/mck-spatial-reality-017.json"



Write-Host ""
Write-Host "=== VALIDATION ==="


npx tsc --noEmit

npm run build

npx tsx tools/architecture/run.ts


Write-Host ""
Write-Host "MCK-SPATIAL-REALITY-017 COMPLETE"