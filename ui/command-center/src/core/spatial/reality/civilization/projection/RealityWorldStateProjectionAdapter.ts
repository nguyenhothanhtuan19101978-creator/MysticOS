export class RealityWorldStateProjectionAdapter {


static project(
member:any
){


return {

entityId:
member.entityId,


civilizationId:
member.civilizationId,


role:
member.role,


active:
member.active,


timestamp:
Date.now()


};


}

}
