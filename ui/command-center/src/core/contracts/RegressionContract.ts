export interface RegressionResult {

    status:
        | "PASS"
        | "BLOCK";


    reasons:string[];

}
