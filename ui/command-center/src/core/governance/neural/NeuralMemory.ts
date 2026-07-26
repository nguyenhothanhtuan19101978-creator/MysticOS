/**
 * Governance Neural Memory
 */


export class NeuralMemory {


    private data:string[] = [];





    store(

        value:string

    ){

        this.data.push(value);

    }






    recall(){

        return [

            ...this.data

        ];

    }


}