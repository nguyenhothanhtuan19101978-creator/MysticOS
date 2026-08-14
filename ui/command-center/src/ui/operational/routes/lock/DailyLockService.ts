export class DailyLockService {


lock(

status:string

){

if(status!=="VERIFIED"){

throw new Error(
"Cannot lock unverified operation"
);

}


return "LOCKED";

}


}

