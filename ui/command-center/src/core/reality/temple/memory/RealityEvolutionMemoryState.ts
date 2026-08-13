import type {
    RealityEvolutionMemoryContract
} from "./RealityEvolutionMemoryContract";


export interface RealityEvolutionMemoryState {

    active:boolean;

    records:
        RealityEvolutionMemoryContract[];

}
