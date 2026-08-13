
import {
TempleEternalMemoryEngine
}
from "./TempleEternalMemoryEngine";


import {
TempleKnowledgeArchiveEngine
}
from "./TempleKnowledgeArchiveEngine";



export class TempleCosmicKnowledgeController {



private memory:
TempleEternalMemoryEngine;


private archive:
TempleKnowledgeArchiveEngine;



constructor(){


this.memory =
new TempleEternalMemoryEngine();


this.archive =
new TempleKnowledgeArchiveEngine();


}



snapshot(){


return {


memories:
this.memory.retrieve(),


knowledge:
this.archive.search()


};


}


}

