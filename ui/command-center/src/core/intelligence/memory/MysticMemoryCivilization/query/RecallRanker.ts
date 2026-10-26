import type { MemoryRecord } from "../contracts/MemoryRecordContract";

export class RecallRanker {


rank(
records: MemoryRecord[]
){

return records.sort(
(a,b)=>{

return (
b.timestamp ?? 0
)
-
(
a.timestamp ?? 0
);

});

}


}
