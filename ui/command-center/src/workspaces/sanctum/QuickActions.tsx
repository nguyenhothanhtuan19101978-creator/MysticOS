interface ActionItem {

  id: string;

  title: string;

  description: string;

  icon: string;

}



const actions: ActionItem[] = [

  {
    id: "council",
    title: "Call Council",
    description: "Open AI Council workspace",
    icon: "◈",
  },


  {
    id: "mission",
    title: "Create Mission",
    description: "Start a new objective",
    icon: "◎",
  },


  {
    id: "memory",
    title: "Review Memory",
    description: "Access knowledge history",
    icon: "◌",
  },


  {
    id: "emergency",
    title: "Emergency",
    description: "Open emergency control",
    icon: "⚠",
  },

];



export default function QuickActions(){

  return (

    <section
      className="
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
          Quick Actions
        </h2>


        <p
          className="
            text-sm
            text-muted-foreground
          "
        >
          Founder operational shortcuts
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
          actions.map(
            (action) => (

              <button
                key={
                  action.id
                }

                className="
                  text-left
                  rounded-lg
                  border
                  p-4
                  hover:bg-muted
                  transition
                "
              >

                <div
                  className="
                    flex
                    items-center
                    gap-3
                  "
                >

                  <span
                    className="
                      text-xl
                    "
                  >
                    {
                      action.icon
                    }
                  </span>


                  <div>

                    <h3
                      className="
                        text-sm
                        font-semibold
                      "
                    >
                      {
                        action.title
                      }
                    </h3>


                    <p
                      className="
                        text-xs
                        text-muted-foreground
                      "
                    >
                      {
                        action.description
                      }
                    </p>

                  </div>


                </div>


              </button>

            )
          )
        }

      </div>


    </section>

  );

}