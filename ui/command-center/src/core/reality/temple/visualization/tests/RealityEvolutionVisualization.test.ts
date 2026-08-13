import {
    RealityEvolutionVisualizationAdapter
} from "../RealityEvolutionVisualizationAdapter";


export function RealityEvolutionVisualizationTest(){


    const adapter =
        new RealityEvolutionVisualizationAdapter();


    const result =
        adapter.adapt({

            phase:"adaptive",

            awareness:95,

            signalCount:3,

            recommendation:true,

            governance:"active"

        });


    return (
        result.evolutionState === "adaptive"
    );

}
