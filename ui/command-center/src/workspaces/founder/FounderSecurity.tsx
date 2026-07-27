import {

  accessManager,

  sessionManager,

  securityAudit,

} from "../../core/security";



export default function FounderSecurity(){


  const accessLevel =
    accessManager.getAccessLevel(
      "FOUNDER-001"
    );



  const sessions =
    sessionManager.listSessions();



  const events =
    securityAudit.getEvents();



  const controls = [

    {
      title: "Founder Access",

      description:
        "Current founder permission level",

      status:
        accessLevel,

    },


    {
      title: "Active Sessions",

      description:
        "Current system sessions",

      status:
        String(
          sessions.length
        ),

    },


    {
      title: "Security Events",

      description:
        "Recorded security activities",

      status:
        String(
          events.length
        ),

    },


    {
      title: "Security Core",

      description:
        "Identity protection services",

      status:
        "Online",

    },

  ];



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
          Founder Security
        </h2>


        <p
          className="
            text-sm
            text-muted-foreground
          "
        >
          Identity protection and access management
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
          controls.map(

            control => (

              <div
                key={
                  control.title
                }

                className="
                  rounded-md
                  border
                  p-4
                "
              >

                <h3
                  className="
                    font-semibold
                  "
                >
                  {
                    control.title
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
                    control.description
                  }
                </p>


                <div
                  className="
                    mt-3
                    text-xs
                    font-medium
                  "
                >
                  Status: {control.status}
                </div>


              </div>

            )

          )
        }

      </div>


    </section>

  );

}