export class DriverDropOffPredictionEngine {


predict(driver:any){


let score=0;


if(driver.continuousDays>20){

score+=50;

}


if(driver.exceptionCount>2){

score+=40;

}


return {


driverId:driver.id,


riskScore:score,


prediction:

score>=70

?

"DROP_OFF_RISK"

:

"STABLE",


reason:

"History based prediction"


};


}


}

