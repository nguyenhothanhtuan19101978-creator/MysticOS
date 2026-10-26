export class RealityEvidenceCorrelationEngine {


static correlate(
 evidence:Array<{ reliability: number; impact: number }>
){


return {


count:
evidence.length,


score:
evidence.length
?
evidence.reduce(
(a,b)=>
a+
(
b.reliability*
b.impact
),
0
)/evidence.length
:
0,


timestamp:
Date.now()


};


}

}
