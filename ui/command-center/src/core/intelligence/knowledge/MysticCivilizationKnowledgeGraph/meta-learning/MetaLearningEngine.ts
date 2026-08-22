import type {
LearningExperience
} from "./LearningExperience";


import type {
LearningEvaluation
} from "./LearningEvaluation";


export class MetaLearningEngine {


evaluate(
experience:LearningExperience
):LearningEvaluation {


return {

success:
experience.result === "success",

lesson:
`Improve learning from ${experience.source}`

};


}


}
