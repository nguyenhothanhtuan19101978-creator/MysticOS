export class MysticOSWorldAdaptationGovernanceAdapter {



validate(
adaptation:{ worldId: string; environmentAction: string }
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
