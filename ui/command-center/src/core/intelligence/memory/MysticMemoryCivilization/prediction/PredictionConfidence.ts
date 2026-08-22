export class PredictionConfidence {


calculate(
confidence:number
){

return {

value:
Math.max(
0,
Math.min(
confidence,
1
)

)

};

}


}
