export class MysticOSRealityTemporalProjectionAdapter {


project(
history:any[]
){

return {


past:
history.slice(
0,
-1
),


current:
history[
history.length - 1
],


state:
"temporal-projected"


};


}


}
