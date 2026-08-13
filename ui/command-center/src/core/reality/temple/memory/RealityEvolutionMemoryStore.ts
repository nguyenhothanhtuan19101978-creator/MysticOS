import type {
    RealityEvolutionMemoryContract
} from "./RealityEvolutionMemoryContract";


export class RealityEvolutionMemoryStore {


    private records:
        RealityEvolutionMemoryContract[] = [];


    add(
        record:RealityEvolutionMemoryContract
    ){

        this.records.push(record);

    }


    size(){

        return this.records.length;

    }

}
