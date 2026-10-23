import type {
 OperationalPattern
}
from "../contracts/OperationalPatternContract";



export class OperationalPatternDiscoveryEngine {



 discover(
    records:
    {
        routeId:string;
        departureTime:string;
    }[]
 )
 :
 OperationalPattern[]
 {


    const grouped =
    new Map<string,string[]>();


    records.forEach(record=>{


        const current =
        grouped.get(record.routeId)
        ?? [];


        current.push(
            record.departureTime
        );


        grouped.set(
            record.routeId,
            current
        );


    });



    return Array.from(
        grouped.entries()
    )
    .map(
        ([routeId,times])=>{


            const stable =
            new Set(times).size === 1;



            return {


                patternId:
                `${routeId}-PATTERN-001`,


                routeId,


                patternType:
                stable
                ?
                "STABLE_OPERATION"
                :
                "DEPARTURE_DEVIATION",


                confidence:
                stable
                ?
                1
                :
                0.5,


                evidenceCount:
                times.length


            };


        }
    );


 }


}

