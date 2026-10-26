export class RealityGovernanceProjectionAdapter {


static project(
insight:{ recommendation: unknown; alignmentScore: unknown; riskScore: number; timestamp: unknown }
){

return {

status:
insight.recommendation,

alignment:
insight.alignmentScore,

risk:
insight.riskScore,

timestamp:
insight.timestamp

};

}

}
