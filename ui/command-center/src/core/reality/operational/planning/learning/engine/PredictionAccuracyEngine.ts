export class PredictionAccuracyEngine {


evaluate(

prediction:any,

actual:any

){


return {


correct:

prediction===actual


};


}


}

