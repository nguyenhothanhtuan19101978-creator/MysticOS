import type {
ReasoningRule
} from "./ReasoningRule";


import type {
KnowledgeInference
} from "./KnowledgeInference";


export class ReasoningEngine {



infer(
rule:ReasoningRule
):KnowledgeInference {


return {

statement:
rule.result,

confidence:
0.8

};


}


}
