export class OperationalTimelineBuilder {


build(records:any[]){


return records.map(

record=>({

date:record.timestamp,

event:record.eventType,

detail:record.reason

})

);


}


}

