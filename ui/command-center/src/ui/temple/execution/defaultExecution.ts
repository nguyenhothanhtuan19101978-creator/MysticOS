// src/ui/temple/execution/defaultExecution.ts


import {

    GoalExecutionEngine

} from "./GoalExecutionEngine";


import {

    ActionExecutor

} from "./ActionExecutor";


import {

    FeedbackCollector

} from "./FeedbackCollector";





export const executionEngine =

new GoalExecutionEngine();





export const actionExecutor =

new ActionExecutor();





export const feedbackCollector =

new FeedbackCollector();





export const executionPlan =

executionEngine.createPlan(

    "IMPROVE INTELLIGENCE"

);





export const executionResult =

actionExecutor.execute(

    "ANALYZE"

);





export const feedback =

feedbackCollector.collect(

    "ANALYZE"

);