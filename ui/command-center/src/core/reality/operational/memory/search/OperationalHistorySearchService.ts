export class OperationalHistorySearchService {


search(

records:any[],

filter:any

){


return records.filter(

record=>{


if(filter.routeId){

return record.routeId===filter.routeId;

}


return true;


}

);


}


}

