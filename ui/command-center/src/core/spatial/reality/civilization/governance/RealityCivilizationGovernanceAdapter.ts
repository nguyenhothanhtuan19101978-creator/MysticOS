export class RealityCivilizationGovernanceAdapter {


static evaluate(
member:any
){


return {


entityId:
member.entityId,


decision:
member.active
?"allowed"
:"blocked",


reason:
member.active
?"valid membership"
:"inactive membership",


timestamp:
Date.now()


};


}

}
