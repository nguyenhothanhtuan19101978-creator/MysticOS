export class RealitySimulationConfidenceModel {

    calculate(
        complexity: number
    ): number {

        return Math.max(
            0,
            1 - (complexity * 0.1)
        );

    }

}
