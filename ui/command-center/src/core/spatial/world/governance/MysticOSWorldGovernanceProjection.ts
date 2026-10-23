export class MysticOSWorldGovernanceProjection {


project(
result:any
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
