import type {
    RuntimeEvent
} from "./RuntimeEvent";




class RuntimeEventStore {



    private events: RuntimeEvent[] = [];



    private listeners:
        Array<
            (
                event: RuntimeEvent
            ) => void
        >
        = [];






    add(event: RuntimeEvent): void {
  console.log("[TRACE RuntimeEventStore] ADD ENTER", {
    type: event.type,
    source: event.source,
    id: event.id,
  });

  this.events.push(event);

  if (this.events.length > 200) {
    this.events.shift();
  }

  let index = 0;

  for (const listener of this.listeners) {
    index++;

    console.log(
      `[TRACE RuntimeEventStore] LISTENER ${index} ENTER`,
    );

    listener(event);

    console.log(
      `[TRACE RuntimeEventStore] LISTENER ${index} EXIT`,
    );
  }

  console.log("[TRACE RuntimeEventStore] ADD EXIT");
}





    publish(
        event: RuntimeEvent
    ): void {



        this.add(
            event
        );


    }








    subscribe(
        listener:
        (
            event: RuntimeEvent
        ) => void
    ){



        this.listeners.push(
            listener
        );



        return ()=>{



            this.listeners =

                this.listeners.filter(

                    item =>
                        item !== listener

                );


        };


    }








    list(): RuntimeEvent[] {



        return [

            ...this.events

        ];


    }








    latest(
        count:number = 20
    ):RuntimeEvent[] {



        return this.events.slice(

            -count

        );


    }








    clear(): void {



        this.events = [];



    }








    count():number {



        return this.events.length;


    }



}







export const runtimeEventStore =

    new RuntimeEventStore();





export {

    RuntimeEventStore

};