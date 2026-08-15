import type {
 OperationalAssignmentRecord
}
from "../contracts/OperationalAssignmentImportContract";


export class ExcelAssignmentParser {


 parse(
    rows:Record<string,string>[]
 )
 : OperationalAssignmentRecord[] {


    return rows.map(
        row => ({


            mst:
            row.MST,


            routeName:
            row.Route,


            driver:
            row.Driver,


            departureTime:
            row.Departure,


            arrivalTime:
            row.Arrival


        })
    );


 }


}

