import {
  SanctumHeader,
  ExecutiveSummary,
  QuickActions,
} from "./index";



export default function SanctumWorkspace(){

  return (

    <div
      className="
        w-full
        h-full
        flex
        flex-col
        overflow-auto
      "
    >

      <SanctumHeader />


      <main
        className="
          flex-1
          p-6
          space-y-6
        "
      >

        <ExecutiveSummary />

        <QuickActions />

      </main>


    </div>

  );

}