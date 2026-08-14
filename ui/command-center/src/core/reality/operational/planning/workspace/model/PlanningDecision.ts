export interface PlanningDecision {


routeId:string;


driverId:string;


decision:

| "APPROVED"

| "ADJUSTED"

| "REJECTED";


}

