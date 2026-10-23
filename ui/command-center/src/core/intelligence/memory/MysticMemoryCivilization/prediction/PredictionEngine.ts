import type {
MemoryPattern
} from "./MemoryPatternAnalyzer";


export interface PredictionResult {

    prediction:string;

    confidence:number;

}



export class PredictionEngine {


predict(
pattern:MemoryPattern
):PredictionResult {


if(pattern.occurrences > 0){

return {

prediction:
`Future repetition risk: ${pattern.pattern}`,

confidence:
Math.min(
pattern.occurrences / 10,
1
)

};

}


return {

prediction:
"No prediction",

confidence:
0

};


}


}
