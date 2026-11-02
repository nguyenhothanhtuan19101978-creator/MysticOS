
export class RealityMemoryPersistenceAdapter {


connect<TRuntime>(runtime: TRuntime){


return {


connected:true,


runtime,


timestamp:

Date.now()


};


}


}

