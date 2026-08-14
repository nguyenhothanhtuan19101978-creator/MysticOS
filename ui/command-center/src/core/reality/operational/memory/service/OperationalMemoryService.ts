import { OperationalMemoryRepository } 
from "../repository/OperationalMemoryRepository";

import { OperationalMemoryRecord }
from "../domain/OperationalMemoryRecord";


export class OperationalMemoryService {


constructor(
 private repository:OperationalMemoryRepository
){}



record(
 memory:OperationalMemoryRecord
){

 this.repository.save(memory);

}



}
