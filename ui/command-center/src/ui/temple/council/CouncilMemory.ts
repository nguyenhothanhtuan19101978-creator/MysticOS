// src/ui/temple/council/CouncilMemory.ts


export class CouncilMemory {



    private memories:string[] = [];





    remember(

        value:string

    ){


        this.memories.push(value);


    }





    recall(){


        return this.memories;


    }


}