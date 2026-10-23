export class RealityCivilizationQueryEngine {


static byCivilization(
members:any[],
civilizationId:string
){

return members.filter(
m=>m.civilizationId===civilizationId
);

}

}
