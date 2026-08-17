export class RealityRegressionGuard {


compare(current:any,baseline:any){


return {


sameLayers:

JSON.stringify(current.layers)
===
JSON.stringify(baseline.layers),


status:
"CHECKED"


};


}


}

