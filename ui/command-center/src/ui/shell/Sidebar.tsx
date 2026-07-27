import {
  useWorkspace,
} from "../../platform/workspace";



export default function Sidebar() {


  const {
    workspaces,
    activeWorkspace,
    openWorkspace,
  } =
  useWorkspace();



  return (

    <aside
      className="
        w-64
        h-full
        border-r
        bg-background
        shrink-0
        flex
        flex-col
      "
    >

      {/* Navigation Header */}
      <div
        className="
          h-14
          px-5
          flex
          items-center
          border-b
          text-sm
          font-semibold
        "
      >
        Workspace
      </div>



      {/* Workspace List */}
      <nav
        className="
          flex-1
          p-3
          space-y-1
        "
      >

        {
          workspaces.map(
            (workspace) => (

              <button
                key={
                  workspace.id
                }

                onClick={() =>
                  openWorkspace(
                    workspace.id
                  )
                }

                className={`
                  w-full
                  flex
                  items-center
                  gap-3
                  px-3
                  py-2
                  rounded-md
                  text-sm
                  transition
                  ${
                    activeWorkspace?.id
                    ===
                    workspace.id
                    ?
                    "bg-muted"
                    :
                    "hover:bg-muted"
                  }
                `}
              >

                <span>
                  {
                    workspace.icon
                    ??
                    "◇"
                  }
                </span>


                <span>
                  {
                    workspace.title
                  }
                </span>


              </button>

            )
          )
        }


        {
          workspaces.length === 0
          &&
          (
            <div
              className="
                text-xs
                text-muted-foreground
                px-3
                py-2
              "
            >
              No workspace registered
            </div>
          )
        }

      </nav>



      <div
        className="
          p-4
          border-t
          text-xs
          text-muted-foreground
        "
      >
        MysticOS Construction
      </div>


    </aside>

  );

}