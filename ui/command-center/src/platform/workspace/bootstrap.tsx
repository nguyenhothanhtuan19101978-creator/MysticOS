import {
  workspaceRegistry,
} from "./WorkspaceRegistry";


import {
  SanctumWorkspace,
} from "../../workspaces/sanctum";



export function bootstrapWorkspaces(){

  workspaceRegistry.register({

    id: "sanctum",

    title: "Sanctum",

    icon: "⌂",

    render: () => (
      <SanctumWorkspace />
    ),

  });



  workspaceRegistry.register({

    id: "council",

    title: "Council",

    icon: "◈",

  });



  workspaceRegistry.register({

    id: "mission",

    title: "Mission",

    icon: "◎",

  });



  workspaceRegistry.register({

    id: "memory",

    title: "Memory",

    icon: "◌",

  });



  workspaceRegistry.register({

    id: "knowledge",

    title: "Knowledge",

    icon: "◇",

  });

}