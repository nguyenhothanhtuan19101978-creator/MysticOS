import {
    RealityEvolutionSurfaceProvider
} from "../RealityEvolutionSurfaceProvider";


export function RealityEvolutionSurfaceTest(){

    const provider =
        new RealityEvolutionSurfaceProvider({
            phase:"autonomous",
            awareness:100,
            signalCount:5,
            recommendation:true,
            governance:"allowed"
        });


    return (
        provider.provide().phase === "autonomous"
    );
}
