import {
    MysticOSArchitectStrategyPortfolioAnalyzer
} from "./MysticOSArchitectStrategyPortfolioAnalyzer";

import {
    MysticOSArchitectStrategyPortfolioIntelligence
} from "./MysticOSArchitectStrategyPortfolioIntelligence";

export class MysticOSArchitectStrategyPortfolioAdapter {

    private readonly analyzer:
        MysticOSArchitectStrategyPortfolioAnalyzer;

    private readonly intelligence:
        MysticOSArchitectStrategyPortfolioIntelligence;

    constructor(){

        this.analyzer =
            new MysticOSArchitectStrategyPortfolioAnalyzer();

        this.intelligence =
            new MysticOSArchitectStrategyPortfolioIntelligence();

    }

    analyze(
        strategies:any[],
        requiredCapabilities:string[] = []
    ){

        const portfolio =
            this.analyzer.analyze(
                strategies,
                requiredCapabilities
            );

        const recommendations =
            this.intelligence.recommend(
                portfolio
            );

        return {

            portfolio,

            recommendations

        };

    }

}
