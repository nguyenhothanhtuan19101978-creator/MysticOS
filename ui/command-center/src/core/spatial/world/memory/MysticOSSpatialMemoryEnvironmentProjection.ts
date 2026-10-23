export class MysticOSSpatialMemoryEnvironmentProjection {


project(
analysis:any
){

return {


worldMemoryLevel:
analysis.influence,


adaptive:
analysis.count > 0


};


}


}
