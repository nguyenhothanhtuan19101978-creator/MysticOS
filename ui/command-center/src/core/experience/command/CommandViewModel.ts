export interface CommandCharacterView {

  id:string;

  name:string;

  symbol:string;

  role:string;

  status:string;

}



export interface CommandTempleView {


  title:string;


  state:string;


  characters:
  CommandCharacterView[];


  areas:
  {
    id:string;

    name:string;

    symbol:string;

    status:string;

  }[];

}