import {
  identityService,
} from "../../core/security";



export default function FounderIdentity(){

  const identity =
    identityService.getIdentity();



  const items = [

    {
      label: "Founder ID",
      value: identity.id,
    },


    {
      label: "Name",
      value: identity.name,
    },


    {
      label: "Role",
      value: identity.role,
    },


    {
      label: "Authority",
      value: identity.level,
    },


    {
      label: "Status",
      value: identity.status,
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
          Founder Identity
        </h2>


        <p
          className="
            text-sm
            text-muted-foreground
          "
        >
          Founder authority profile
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
          items.map(

            item => (

              <div
                key={
                  item.label
                }

                className="
                  rounded-md
                  border
                  p-4
                "
              >

                <div
                  className="
                    text-xs
                    text-muted-foreground
                  "
                >
                  {
                    item.label
                  }
                </div>


                <div
                  className="
                    mt-1
                    font-semibold
                  "
                >
                  {
                    item.value
                  }
                </div>


              </div>

            )

          )
        }

      </div>


    </section>

  );

}