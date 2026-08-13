
import type {
TempleRelationshipRecord
}
from "./TempleRelationshipRecord";


export class TempleAffinityEngine {


evolve(
record:TempleRelationshipRecord
){


return {


...record,


affinity:
Math.min(
record.affinity + 0.01,
1
),


trustLevel:
Math.min(
record.trustLevel + 0.005,
1
)


};


}


}

