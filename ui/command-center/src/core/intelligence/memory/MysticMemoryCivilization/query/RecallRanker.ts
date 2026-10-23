export class RecallRanker {


rank(
records:any[]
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
