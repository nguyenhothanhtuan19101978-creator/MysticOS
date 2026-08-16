import { MysticCommandSurface } from "../command-center/surfaces/MysticCommandSurface";`r`n`r`nimport type { ReactNode } from "react";

import { MysticCommandSurface } from "../command-center/surfaces/MysticCommandSurface";`r`n`r`nimport { MysticOSSpatialRegion } from "./MysticOSSpatialRegion";

import { MysticCommandSurface } from "../command-center/surfaces/MysticCommandSurface";`r`n`r`nimport { TempleShell } from "../../temple/components/TempleShell";
import { MysticCommandSurface } from "../command-center/surfaces/MysticCommandSurface";`r`n`r`nimport { TempleAtmosphere } from "../../temple/TempleAtmosphere";

import { MysticCommandSurface } from "../command-center/surfaces/MysticCommandSurface";`r`n`r`nimport { MysticReality3DRenderer } from "../render3d/components/MysticReality3DRenderer";

import { MysticCommandSurface } from "../command-center/surfaces/MysticCommandSurface";`r`n`r`nimport { FounderZone } from "../zones/FounderZone";
import { MysticCommandSurface } from "../command-center/surfaces/MysticCommandSurface";`r`n`r`nimport { RuntimeZone } from "../zones/RuntimeZone";
import { MysticCommandSurface } from "../command-center/surfaces/MysticCommandSurface";`r`n`r`nimport { IntelligenceZone } from "../zones/IntelligenceZone";
import { MysticCommandSurface } from "../command-center/surfaces/MysticCommandSurface";`r`n`r`nimport { GovernanceZone } from "../zones/GovernanceZone";
import { MysticCommandSurface } from "../command-center/surfaces/MysticCommandSurface";`r`n`r`nimport { EvolutionZone } from "../zones/EvolutionZone";
import { MysticCommandSurface } from "../command-center/surfaces/MysticCommandSurface";`r`n`r`nimport { StrategicPlanningZone } from "../zones/StrategicPlanningZone";


interface MysticOSWorldCompositionProps {
  realityEnabled?: boolean;
  atmosphere?: boolean;
  children?: ReactNode;
}


/**
 * MysticOS World Composition
 *
 * Root spatial composition surface.
 *
 * Layer architecture:
 *
 * 0   Reality 3D Runtime
 * 10  Spatial World
 * 30  Mystic Temple
 *
 */

export function MysticOSWorldComposition(
  {
    realityEnabled = true,
    atmosphere = true,
    children,
  }: MysticOSWorldCompositionProps,
) {

  return (
    <div
      className="
        mysticos-world-composition
        relative
        w-full
        h-full
        overflow-hidden
      "
      data-layer="world-composition"
    >


      {/* =====================================
          REALITY 3D FOUNDATION
      ====================================== */}

      {
        realityEnabled && (
          <div
            className="
              absolute
              inset-0
              z-0
            "
            data-layer="reality-runtime"
          >

            <MysticReality3DRenderer>
              {children}
            </MysticReality3DRenderer>

          </div>
        )
      }




      {/* =====================================
          SPATIAL WORLD REGION
      ====================================== */}

      <div
        className="
          absolute
          inset-0
          z-10
        "
        data-layer="spatial-world"
      >

        <MysticOSSpatialRegion
          id="mysticos-world"
        >

          <FounderZone />

          <RuntimeZone />

          <IntelligenceZone />

          <GovernanceZone />

          <EvolutionZone />

          <StrategicPlanningZone />


        </MysticOSSpatialRegion>

      </div>

      import { MysticCommandSurface } from "../command-center/surfaces/MysticCommandSurface";`r`n`r`nimport { FounderCivilizationSurface } from "../../founder/civilization/FounderCivilizationSurface";





      {/* =====================================
          MYSTIC TEMPLE CORE
      ====================================== */}

      <div
        className="
          absolute
          inset-0
          z-30
          pointer-events-none
        "
        data-layer="temple-core"
      >

        <TempleShell
          title="MysticOS Temple"
          state="active"
        >`r`n`r`n                <MysticCommandSurface />

          {
            atmosphere && (
              <TempleAtmosphere />
            )
          }


        </TempleShell>

      </div>



    </div>
  );
}


export default MysticOSWorldComposition;
