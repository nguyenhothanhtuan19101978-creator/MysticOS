// src/core/civilization/ResourceManager.ts


export interface Resource {


    name:string;


    amount:number;


}





export class ResourceManager {



private resources:

Resource[]

=

[];





add(

    resource:Resource

){


    this.resources.push(

        resource

    );


}





consume(

    name:string,

    amount:number

){



    const resource =

        this.resources.find(

            item =>

            item.name === name

        );





    if(resource){


        resource.amount -= amount;


    }



}





all(){

    return [

        ...this.resources

    ];

}



}