export class MysticOSWorldAdaptationGovernanceAdapter {



validate(
adaptation:any
){

return {


worldId:
adaptation.worldId,


mutation:
adaptation.environmentAction,


approved:
adaptation.environmentAction !==
"destroy-world-state"


};


}


}
