export class RealityStateMemory {


private snapshot:any=null;



save(state:any){


this.snapshot={

...state,

timestamp:
new Date().toISOString()

};


}



restore(){


return this.snapshot;


}


}

