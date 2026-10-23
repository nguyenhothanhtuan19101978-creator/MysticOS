export interface MysticCommand {

  id: string;

  title: string;

  description: string;

  category: string;

}



class CommandRegistry {


  private commands:
    Map<string, MysticCommand>
    =
    new Map();



  register(

    command: MysticCommand

  ){

    this.commands.set(

      command.id,

      command

    );

  }



  get(

    id:string

  ){

    return this.commands.get(

      id

    );

  }



  list(){

    return Array.from(

      this.commands.values()

    );

  }



  has(

    id:string

  ){

    return this.commands.has(

      id

    );

  }


}



export const commandRegistry =
new CommandRegistry();