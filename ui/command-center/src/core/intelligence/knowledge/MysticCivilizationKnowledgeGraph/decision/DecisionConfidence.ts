export class DecisionConfidence {


calculate(
value:number
){

return {

confidence:
Math.max(
0,
Math.min(
value,
1
)

)

};

}


}
