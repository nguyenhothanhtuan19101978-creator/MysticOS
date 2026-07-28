// src/ui/temple/strategy/defaultStrategy.ts


import {

    MissionPlanner

} from "./MissionPlanner";


import {

    StrategyEngine

} from "./StrategyEngine";


import {

    StrategyOptimizer

} from "./StrategyOptimizer";





export const missionPlanner =

new MissionPlanner();





export const strategyEngine =

new StrategyEngine();





export const strategyOptimizer =

new StrategyOptimizer();





export const strategicGoal =

missionPlanner.createMission(

    "BUILD HIGHER INTELLIGENCE"

);





export const strategy =

strategyEngine.generate(

    strategicGoal.goal

);





export const optimizedStrategy =

strategyOptimizer.optimize(

    strategy.strategy

);