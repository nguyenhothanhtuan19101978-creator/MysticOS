export class DriverAvailabilityAnalyzer {


analyze(driver:any){


return {


driverId:driver.id,


available:
driver.status==="AVAILABLE",


continuousDays:
driver.continuousDays


};


}


}

