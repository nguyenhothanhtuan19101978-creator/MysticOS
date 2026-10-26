import {
PatternDetector
} from "./PatternDetector";


import {
LearningMemoryStore
} from "./LearningMemoryStore";



export class LearningLoopRuntime {


private detector =
new PatternDetector();



private store =
new LearningMemoryStore();



learn(
experiences: Parameters<PatternDetector["detect"]>[0]
){

const pattern =
this.detector.detect(
experiences
);


this.store.store(
pattern
);


return pattern;

}



memory(){

return this.store.all();

}


}
