export interface CommandRecord {


  id: string;


  commandId: string;


  actorId: string;


  success: boolean;


  message: string;


  timestamp: number;


}



class CommandHistory {


  private records:
    CommandRecord[]
    =
    [];



  add(

    record:
      Omit<
        CommandRecord,
        "id" | "timestamp"
      >

  ){


    const entry:
      CommandRecord =
    {

      id:
        crypto.randomUUID(),


      timestamp:
        Date.now(),


      ...record,

    };



    this.records.push(

      entry

    );



    return entry;

  }



  list(){


    return [

      ...this.records

    ];

  }



  getByActor(

    actorId:string

  ){


    return this.records.filter(

      record =>

        record.actorId === actorId

    );

  }



  clear(){


    this.records = [];


  }


}



export const commandHistory =
new CommandHistory();