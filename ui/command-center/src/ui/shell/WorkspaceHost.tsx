import {
  useWorkspace,
} from "../../platform/workspace";



export default function WorkspaceHost(){

  const {
    activeWorkspace,
  } =
  useWorkspace();



  if(!activeWorkspace){

    return (

      <section
        className="
          w-full
          h-full
          flex
          items-center
          justify-center
          bg-background
        "
      >

        <div
          className="
            text-center
            text-muted-foreground
          "
        >

          <h2
            className="
              text-lg
              font-semibold
              mb-2
            "
          >
            Founder Workspace
          </h2>


          <p
            className="
              text-sm
            "
          >
            Select a workspace to begin
          </p>


        </div>

      </section>

    );

  }



  return (

    <section
      className="
        w-full
        h-full
        overflow-hidden
        bg-background
      "
    >

      {
        activeWorkspace.render
        ?
        activeWorkspace.render()
        :
        (

          <div
            className="
              w-full
              h-full
              flex
              items-center
              justify-center
              text-muted-foreground
            "
          >

            Workspace module coming soon

          </div>

        )
      }


    </section>

  );

}