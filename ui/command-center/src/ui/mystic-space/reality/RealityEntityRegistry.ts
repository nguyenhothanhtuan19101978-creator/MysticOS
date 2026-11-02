export interface RealityEntityTransform {

    x:number;

    y:number;

    z:number;

}



export interface RealityEntity {


    id:string;


    name:string;


    type:

        | "founder"

        | "temple"

        | "intelligence"

        | "command";



    transform:RealityEntityTransform;



    presence:number;


    active:boolean;



}



export class RealityEntityRegistry {



private entities:

RealityEntity[] = [];




register(entity: RealityEntity) {
    const existingIndex = this.entities.findIndex(
        existing => existing.id === entity.id
    );

    if (existingIndex === -1) {
        this.entities.push(entity);
        return;
    }

    this.entities[existingIndex] = entity;
}




getAll(){

return this.entities;

}




get(

id:string

){

return this.entities.find(

entity => entity.id === id

);


}



}



export const realityEntityRegistry =

new RealityEntityRegistry();

