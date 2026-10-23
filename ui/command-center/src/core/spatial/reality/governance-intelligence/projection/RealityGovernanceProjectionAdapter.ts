export class RealityGovernanceProjectionAdapter {


static project(
insight:any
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
