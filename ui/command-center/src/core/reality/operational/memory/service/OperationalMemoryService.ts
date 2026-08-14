export class OperationalMemoryService {


constructor(

private repository:any

){}



record(

memory:any

){

return this.repository.save(memory);

}



queryRoute(

routeId:string

){

return this.repository.findByRoute(routeId);

}


}

