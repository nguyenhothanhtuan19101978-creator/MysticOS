export class RealityConstitutionProjectionAdapter {


static project(
insight:any
){

return {

status:
insight.status,

alignment:
insight.alignmentScore,

integrity:
insight.integrityScore,

timestamp:
insight.timestamp

};

}

}
