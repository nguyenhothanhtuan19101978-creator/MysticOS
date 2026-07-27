interface EmergencyAction {

  title: string;

  description: string;

  status: string;

}



const actions: EmergencyAction[] = [

  {
    title: "System Lockdown",
    description: "Restrict critical system access",
    status: "Standby",
  },


  {
    title: "Security Review",
    description: "Start emergency security inspection",
    status: "Available",
  },


  {
    title: "Emergency Contact",
    description: "Prepare emergency communication channel",
    status: "Ready",
  },


];



export default function EmergencyProtocol(){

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
          🚨 Emergency Protocol
        </h2>


        <p
          className="
            text-sm
            text-muted-foreground
          "
        >
          Founder emergency response controls
        </p>

      </div>



      <div
        className="
          grid
          grid-cols-1
          md:grid-cols-3
          gap-4
        "
      >

        {
          actions.map(
            (action) => (

              <div
                key={
                  action.title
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
                    action.title
                  }
                </h3>


                <p
                  className="
                    mt-2
                    text-sm
                    text-muted-foreground
                  "
                >
                  {
                    action.description
                  }
                </p>


                <div
                  className="
                    mt-3
                    text-xs
                    font-medium
                  "
                >
                  Status: {action.status}
                </div>


              </div>

            )
          )
        }

      </div>


    </section>

  );

}