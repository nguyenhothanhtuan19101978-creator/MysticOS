export interface RealityExperienceMemoryContract {


entityId:string;


realmId:string;


experience:
| "observed"
| "interacted"
| "changed"
| "evolved";


metadata:{

intensity:number;

significance:number;

};


timestamp:number;


}
