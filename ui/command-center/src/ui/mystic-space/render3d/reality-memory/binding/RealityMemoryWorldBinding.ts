
export class RealityMemoryWorldBinding {


bind(memory: unknown){

return {

worldMemoryConnected:true,

source:

memory,

timestamp:

Date.now()

};

}


}

