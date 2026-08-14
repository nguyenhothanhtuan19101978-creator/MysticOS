export class DriverRiskScoringEngine {


score(driver:any){


let risk=0;


if(driver.continuousDays>20){

risk+=50;

}


if(driver.exceptionCount>2){

risk+=40;

}


return {


driverId:driver.id,

risk

};


}


}

