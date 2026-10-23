export interface CouncilVerificationSnapshot {


    id: string;


    buildStatus:
        "PASS"
        |
        "FAIL"
        |
        "UNKNOWN";



    architectureStatus:
        "PASS"
        |
        "FAIL"
        |
        "UNKNOWN";



    cycles:
        number;



    violations:
        number;



    source:
        string;



    timestamp:
        number;


}
