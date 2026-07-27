// src/workspaces/founder/FounderWorkspace.tsx


import {

  FounderIdentity,

  FounderSecurity,

  EmergencyProtocol,

  FounderCommands,

  FounderDashboard,

} from "./index";


import {

  IntelligenceDashboard,

} from "./intelligence";





export default function FounderWorkspace(){



  return (


    <div

      className="
        w-full
        h-full
        overflow-auto
        flex
        flex-col
        p-6
        space-y-6
      "

    >



      <header>


        <h1

          className="
            text-2xl
            font-semibold
          "

        >

          Founder Chamber

        </h1>



        <p

          className="
            text-sm
            text-muted-foreground
          "

        >

          Founder control, security and operational intelligence space

        </p>



      </header>





      <FounderIdentity />



      <FounderSecurity />



      <EmergencyProtocol />



      <FounderCommands />



      <FounderDashboard />



      <IntelligenceDashboard />



    </div>


  );

}