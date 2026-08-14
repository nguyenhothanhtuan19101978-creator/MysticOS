export class DriverOperationRiskAnalyzer {


analyze(

driver:any

){


let risk="LOW";


if(driver.consecutiveDays>15){

risk="MEDIUM";

}


if(driver.consecutiveDays>25){

risk="HIGH";

}


return {

driverId:driver.id,

risk,

reason:
"Consecutive working days analysis"

};


}


}

