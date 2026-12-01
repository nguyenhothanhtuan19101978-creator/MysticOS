import type { ResearchPipelineDataset, ResearchPipelineContext } from "./ResearchPipelineOrchestrator";
import { getP3ResearchScopeId } from "./P3MeasurementAdapterContract";
export interface P4SourceObservation { readonly sequenceIndex: number; readonly drawId: string; readonly drawDate: string; readonly value: string; }
export interface P4SourceSequence { readonly stationId: string; readonly tierId: string; readonly withinDrawPosition: number; readonly observationCount: number; readonly observations: readonly P4SourceObservation[]; }
export interface P4CanonicalSourceProjection {
 readonly schemaVersion: 1; readonly projectionId: "consensus-tier-position-sequences-v1";
 readonly datasetId: string; readonly datasetContentHash: string; readonly scopeId: string;
 readonly window: ResearchPipelineContext["window"]; readonly eligibleDrawCount: number;
 readonly sequences: readonly P4SourceSequence[];
}
function compareText(a:string,b:string):number{return a<b?-1:a>b?1:0;}
function isRealIsoDate(value:string):boolean{if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;const parsed=new Date(value+"T00:00:00.000Z");return Number.isFinite(parsed.getTime())&&parsed.toISOString().slice(0,10)===value;}
/** One independent chronological stream per regional station/tier/result position. */
export function buildP4CanonicalSourceProjection(dataset:ResearchPipelineDataset,context:ResearchPipelineContext):P4CanonicalSourceProjection{
 if(!dataset||!context||context.domain!=="regional") throw new Error("P4 consensus source projection requires an explicit regional research context.");
 if(context.window?.unit!=="eligible-draws"||!Number.isSafeInteger(context.window.startInclusive)||!Number.isSafeInteger(context.window.endExclusive)||!Array.isArray(context.scope.tierIds)) throw new Error("P4 source projection requires a valid regional draw window and tier selection.");
 if(dataset.contentHash.toLowerCase()!==context.datasetIdentity.contentHash.toLowerCase()||!dataset.datasetId.trim()||!/^sha256:[a-f0-9]{64}$/i.test(dataset.contentHash)) throw new Error("P4 source projection dataset identity does not match the regional research context.");
 const batch=dataset.consensus;
 if(!batch||!Array.isArray(batch.validatedDraws)||!Array.isArray(batch.quarantinedDraws)||!batch.summary||batch.quarantinedDraws.length!==0||batch.summary.pendingDrawCount!==0||batch.summary.disputedDrawCount!==0||batch.summary.validatedDrawCount!==batch.validatedDraws.length||batch.summary.evaluatedDrawCount!==batch.validatedDraws.length) throw new Error("P4 source projection requires a complete, clean consensus batch.");
 const {scope}=context;
 const identity=context.datasetIdentity;
 const identityTiers=[...identity.tierIds].sort(compareText), scopeTiers=[...scope.tierIds].sort(compareText);
 if(identity.stationId!==scope.stationId||identity.drawCount!==context.eligibleDrawCount||identityTiers.length!==scopeTiers.length||identityTiers.some((tier,index)=>tier!==scopeTiers[index])||scopeTiers.length===0||new Set(scopeTiers).size!==scopeTiers.length) throw new Error("P4 source projection regional scope does not match the dataset identity.");
 const draws=[...dataset.consensus.validatedDraws].filter(d=>d.stationId===scope.stationId).sort((a,b)=>compareText(a.drawDate,b.drawDate));
 if(draws.length!==context.eligibleDrawCount||context.window.endExclusive>draws.length||context.window.startInclusive<0||context.window.endExclusive<=context.window.startInclusive) throw new Error("P4 source projection draw sequence does not match the regional eligible-draw window.");
 const ids=new Set<string>();
 let previousDate="";
 let actualResultCount=0;
 for(const draw of draws){
  if(draw.status!=="validated"||!isRealIsoDate(draw.drawDate)||!/^sha256:[a-f0-9]{64}$/i.test(draw.provenance?.consensusHash??"")||ids.has(draw.drawId)) throw new Error("P4 source projection requires unique, validated, provenance-hashed chronological draws.");
  if(previousDate===draw.drawDate) throw new Error("P4 source projection rejects ambiguous same-station same-date draw ordering.");
  previousDate=draw.drawDate;ids.add(draw.drawId);
  const drawTierIds=Object.keys(draw.results).sort(compareText);
  if(drawTierIds.length!==scopeTiers.length||drawTierIds.some((tier,index)=>tier!==scopeTiers[index])) throw new Error("P4 source projection requires the exact declared tier set on every eligible draw.");
  for(const tier of drawTierIds){const values=draw.results[tier];if(!Array.isArray(values)||values.length===0)throw new Error("P4 source projection contains a missing tier result sequence.");actualResultCount+=values.length;}
 }
 if(actualResultCount!==identity.resultCount) throw new Error("P4 source projection result cardinality does not match the regional dataset identity.");
 const selectedDraws=draws.slice(context.window.startInclusive,context.window.endExclusive);
 const sequences:P4SourceSequence[]=[];
 for(const tierId of [...scope.tierIds].sort(compareText)){
  const perDraw=selectedDraws.map(draw=>{const values=draw.results[tierId];if(!Array.isArray(values)||values.length===0||values.some(v=>typeof v!=="string"||!/^\d{2}$/.test(v)))throw new Error("P4 source projection contains a missing or malformed tier result sequence.");return values;});
  const count=perDraw[0].length;
  if(perDraw.some(values=>values.length!==count))throw new Error("P4 source projection rejects missing result positions; each tier position must exist in every eligible draw.");
  for(let position=0;position<count;position++){const observations=selectedDraws.map((draw,sequenceIndex)=>Object.freeze({sequenceIndex,drawId:draw.drawId,drawDate:draw.drawDate,value:perDraw[sequenceIndex][position]}));sequences.push(Object.freeze({stationId:scope.stationId,tierId,withinDrawPosition:position,observationCount:observations.length,observations:Object.freeze(observations)}));}
 }
 if(!sequences.length)throw new Error("P4 source projection requires at least one selected tier-position sequence.");
 return Object.freeze({schemaVersion:1,projectionId:"consensus-tier-position-sequences-v1",datasetId:dataset.datasetId,datasetContentHash:dataset.contentHash,scopeId:getP3ResearchScopeId(context),window:Object.freeze({...context.window}),eligibleDrawCount:selectedDraws.length,sequences:Object.freeze(sequences)});
}
