import {
 OperationalMemoryRecord
}
from "../model/OperationalMemoryRecord";


export class OperationalMemoryRepository {


private records:
OperationalMemoryRecord[]=[];



save(

record:OperationalMemoryRecord

){

this.records.push(record);

}



findByRoute(

routeId:string

){

return this.records.filter(

x=>x.routeId===routeId

);

}


}

