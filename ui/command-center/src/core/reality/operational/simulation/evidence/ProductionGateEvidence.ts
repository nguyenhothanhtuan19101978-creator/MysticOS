export interface ProductionGateEvidence {


scenario:string;


steps:string[];


result:

| "PASS"

| "FAIL";


timestamp:string;


}


