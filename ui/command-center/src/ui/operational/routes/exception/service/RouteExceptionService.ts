import {
 RouteExceptionRecord
}
from "../model/RouteExceptionRecord";


export class RouteExceptionService {


create(

exception:RouteExceptionRecord

){

return {

...exception,

status:"PENDING"

};

}



approve(

exception:RouteExceptionRecord

){

return {

...exception,

status:"APPROVED"

};

}


}

