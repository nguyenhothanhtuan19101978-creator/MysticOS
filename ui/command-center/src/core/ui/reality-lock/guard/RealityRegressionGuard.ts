export class RealityRegressionGuard {


 compare(current:{ layers: string[] },baseline:{ layers: string[] }){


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

