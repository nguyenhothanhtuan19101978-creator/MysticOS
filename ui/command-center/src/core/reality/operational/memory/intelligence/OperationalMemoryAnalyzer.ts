import {
 OperationalMemoryRecord
}
from "../model/OperationalMemoryRecord";


export class OperationalMemoryAnalyzer {


analyze(

records:OperationalMemoryRecord[]

){


return {


total:records.length,


exceptions:

records.filter(

x=>x.eventType==="EXCEPTION"

).length


};


}


}

