export interface OperationalRealityMemoryRecord {


    memoryId:string;


    routeId:string;


    routeName:string;


    date:string;


    driver:string;


    departureTime:string;


    arrivalTime:string;


    source:string;


}


export interface OperationalRealityMemorySnapshot {


    generatedAt:string;


    records:
    OperationalRealityMemoryRecord[];

}
