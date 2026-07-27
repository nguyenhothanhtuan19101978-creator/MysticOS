import type { ReactNode } from "react";

import {
  TopBar,
  Sidebar,
  WorkspaceHost,
  StatusBar,
} from "./index";


interface FounderShellProps {
  children?: ReactNode;
}


export default function FounderShell({
  children,
}: FounderShellProps) {

  return (
    <div
      className="
        min-h-screen
        w-full
        flex
        flex-col
        bg-background
        text-foreground
        overflow-hidden
      "
    >

      {/* Executive Top Layer */}
      <TopBar />


      <div
        className="
          flex
          flex-1
          overflow-hidden
        "
      >

        {/* Navigation Layer */}
        <Sidebar />


        {/* Workspace Layer */}
        <main
          className="
            flex-1
            overflow-auto
          "
        >

          {
            children
            ??
            <WorkspaceHost />
          }

        </main>

      </div>


      {/* System Status Layer */}
      <StatusBar />


    </div>
  );
}