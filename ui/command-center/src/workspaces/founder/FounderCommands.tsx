import {

  commandExecutor,

  commandHistory,

} from "../../core/commands";



const commands = [

  {

    id:
      "open-council",

    title:
      "Open Council",

    description:
      "Access AI Council operations",

  },


  {

    id:
      "start-mission",

    title:
      "Start Mission",

    description:
      "Create and manage objectives",

  },


  {

    id:
      "review-memory",

    title:
      "Review Memory",

    description:
      "Inspect knowledge records",

  },


  {

    id:
      "system-overview",

    title:
      "System Overview",

    description:
      "View MysticOS status",

  },


];



export default function FounderCommands(){



  function executeCommand(

    commandId:string

  ){


    const result =
      commandExecutor.execute({

        commandId,

        actorId:
          "FOUNDER-001",

      });



    commandHistory.add({

      commandId,

      actorId:
        "FOUNDER-001",

      success:
        result.success,

      message:
        result.message,

    });


  }



  return (

    <section

      className="
        rounded-lg
        border
        p-5
        space-y-4
      "

    >


      <div>


        <h2

          className="
            text-lg
            font-semibold
          "

        >

          Founder Commands

        </h2>



        <p

          className="
            text-sm
            text-muted-foreground
          "

        >

          Direct operational controls

        </p>


      </div>



      <div

        className="
          grid
          grid-cols-1
          md:grid-cols-2
          gap-4
        "

      >


        {

          commands.map(

            command => (


              <button

                key={
                  command.id
                }


                onClick={

                  () =>
                    executeCommand(
                      command.id
                    )

                }


                className="
                  text-left
                  rounded-md
                  border
                  p-4
                  hover:bg-muted
                  transition
                "

              >


                <h3

                  className="
                    font-semibold
                  "

                >

                  {
                    command.title
                  }

                </h3>



                <p

                  className="
                    mt-1
                    text-sm
                    text-muted-foreground
                  "

                >

                  {
                    command.description
                  }

                </p>


              </button>


            )

          )

        }


      </div>


    </section>

  );

}