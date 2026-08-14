export class RouteStabilityAnalyzer {


analyze(

records:any[]

){


return {


totalRecords:
records.length,


changes:

records.filter(

x=>x.eventType==="EXCEPTION"

).length


};


}


}

