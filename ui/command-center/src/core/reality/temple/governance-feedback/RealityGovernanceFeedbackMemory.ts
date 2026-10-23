export class RealityGovernanceFeedbackMemory {


    private records:string[] = [];


    remember(
        signal:string
    ){

        this.records.push(signal);

    }


    count(){

        return this.records.length;

    }

}
