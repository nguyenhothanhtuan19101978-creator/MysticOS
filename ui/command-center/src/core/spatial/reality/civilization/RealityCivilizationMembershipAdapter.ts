import type {
RealityCivilizationMembershipContract
}
from "./RealityCivilizationMembershipContract";


export class RealityCivilizationMembershipAdapter {


static materialize(
contract:RealityCivilizationMembershipContract
){


return {

entityId:
contract.entityId,


civilizationId:
contract.civilizationId,


role:
contract.role,


active:true,


timestamp:
contract.timestamp


};


}

}
