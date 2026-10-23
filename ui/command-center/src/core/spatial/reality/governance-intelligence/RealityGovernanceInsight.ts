export interface RealityGovernanceInsight {

civilizationId:string;

alignmentScore:number;

riskScore:number;

recommendation:
| "observe"
| "review"
| "escalate";

timestamp:number;

}
