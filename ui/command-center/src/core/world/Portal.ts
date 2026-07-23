export class Portal {


  id:string;

  title:string;

  icon:string;

  target:string;



  constructor(
    id:string,
    title:string,
    icon:string,
    target:string
  ){

    this.id = id;

    this.title = title;

    this.icon = icon;

    this.target = target;

  }



  travel(
    scene:string
  ){

    console.log(
      `🚪 Traveling to ${scene}`
    );

  }


}