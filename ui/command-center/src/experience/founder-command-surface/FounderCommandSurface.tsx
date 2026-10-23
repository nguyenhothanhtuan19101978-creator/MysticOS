import { FounderMissionPanel,
 } from "./components/FounderMissionPanel";

import {
  FounderAssetPanel
} from "./components/FounderAssetPanel";

import { FounderDecisionPanel,
 } from "./components/FounderDecisionPanel";

import { FounderContinuityPanel,
 } from "./components/FounderContinuityPanel";


import type { FounderCommandModel,
} from "./model/FounderCommandModel";


interface Props {

  model:
    FounderCommandModel;

}



export function FounderCommandSurface(
  {
    model
  }: Props
){

  return (

    <section>

      <FounderMissionPanel
        mission={
          model.mission
        }
      />


      <FounderAssetPanel
        assets={
          model.assets
        }
      />


      <FounderDecisionPanel
        decision={
          model.currentDecision
        }
      />


      <FounderContinuityPanel
        signal={
          model.continuitySignal
        }
      />


    </section>

  );

}



