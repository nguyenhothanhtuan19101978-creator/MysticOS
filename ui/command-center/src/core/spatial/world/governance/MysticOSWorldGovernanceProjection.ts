export class MysticOSWorldGovernanceProjection {


project(
result:{ worldId: string; approved: boolean }
){

return {


worldId:
result.worldId,


state:
result.approved
?
"governed"
:
"blocked"


};


}


}
