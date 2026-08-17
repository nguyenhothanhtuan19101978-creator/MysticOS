export class RealityRepairVerification {


verify(result:any){


return {


status:

result.executed

?

"REPAIR_PIPELINE_READY"

:

"FAILED",


timestamp:

new Date().toISOString()


};


}


}

