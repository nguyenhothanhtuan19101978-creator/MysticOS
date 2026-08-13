export interface RealityCivilizationMembershipContract {


entityId:string;


civilizationId:string;


role:
| "observer"
| "participant"
| "guardian"
| "architect";


contribution:{

knowledge:number;

stability:number;

evolution:number;

};


timestamp:number;


}
