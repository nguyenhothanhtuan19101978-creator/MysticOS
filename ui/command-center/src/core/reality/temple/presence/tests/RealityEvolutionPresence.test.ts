import {
    RealityEvolutionPresenceAdapter
} from "../RealityEvolutionPresenceAdapter";


export function RealityEvolutionPresenceTest(){


    const adapter =
        new RealityEvolutionPresenceAdapter();


    const result =
        adapter.adapt({

            visible:true,

            state:{

                title:"Reality Evolution",

                evolutionState:"adaptive",

                intelligenceLevel:90,

                activity:"active",

                governance:"active"

            }

        });


    return (
        result.presenceMode === "visible"
    );

}
