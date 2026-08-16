import type { ReactNode } from "react";

import { MysticOSSpatialRegion } from "./MysticOSSpatialRegion";

import { TempleShell } from "../../temple/components/TempleShell";
import { TempleAtmosphere } from "../../temple/TempleAtmosphere";

import { MysticReality3DRenderer } from "../render3d/components/MysticReality3DRenderer";

import { FounderZone } from "../zones/FounderZone";
import { RuntimeZone } from "../zones/RuntimeZone";
import { IntelligenceZone } from "../zones/IntelligenceZone";
import { GovernanceZone } from "../zones/GovernanceZone";
import { EvolutionZone } from "../zones/EvolutionZone";
import { StrategicPlanningZone } from "../zones/StrategicPlanningZone";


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

      import { FounderCivilizationSurface } from "../../founder/civilization/FounderCivilizationSurface";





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
        >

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