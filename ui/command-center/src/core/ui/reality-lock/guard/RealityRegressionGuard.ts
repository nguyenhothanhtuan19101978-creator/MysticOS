export class RealityRegressionGuard {


compare(current: { layers: unknown }, baseline: { layers: unknown }){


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

