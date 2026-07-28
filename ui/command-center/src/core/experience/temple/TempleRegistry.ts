import type {
  TempleArea
} from "./TempleArea";



export class TempleRegistry {


  private areas:
  Map<string, TempleArea>
  =
  new Map();



  register(
    area: TempleArea
  ){

    if(
      this.areas.has(area.id)
    ){

      return;

    }


    this.areas.set(
      area.id,
      area
    );

  }



  get(
    id:string
  ){

    return this.areas.get(id);

  }



  getAll(){

    return Array.from(
      this.areas.values()
    );

  }


}



export const templeRegistry =
new TempleRegistry();