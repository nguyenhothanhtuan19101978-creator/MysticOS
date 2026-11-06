
import { useEffect } from "react";
import { useThree } from "@react-three/fiber";

import {
    MysticTempleEnvironment
} from "../components/MysticTempleEnvironment";

import {
    FounderRealityPresence3D
} from "../../entities/FounderRealityPresence3D";

import {
    RealityEnergyFieldProjection
} from "../energy/RealityEnergyFieldProjection";

import {
    RealityEnergyFieldBindingRuntime
} from "../runtime/RealityEnergyFieldBindingRuntime";

import {
    RealityCivilizationWorldRenderer
} from "../civilization/RealityCivilizationWorldRenderer";

import {
    ProceduralEnvironmentRenderer
} from "../procedural/ProceduralEnvironmentRenderer";

import {
    RealityAvatarPresenceRenderer
} from "../avatar/RealityAvatarPresenceRenderer";

import {
    RealityEvolutionPath
} from "../temporal/RealityEvolutionPath";

import {
    RealityAtmosphereResonanceProjection
} from "../atmosphere-resonance/projection/RealityAtmosphereResonanceProjection";

import {
    MysticRealityAtmosphere
} from "../atmosphere/MysticRealityAtmosphere";

import {
    MysticRealityEnergyField
} from "../energy/MysticRealityEnergyField";

import {
    RealityDynamicLightField
} from "../light-resonance/projection/RealityDynamicLightField";

import {
    MysticCosmosStarField
} from "../space/MysticCosmosStarField";

import {
    MysticNebulaResonanceField
} from "../space/MysticNebulaResonanceField";

import {
    RealitySkyEvolutionLayer
} from "../space/RealitySkyEvolutionLayer";

import {
    CivilizationAuraHorizon
} from "../civilization/CivilizationAuraHorizon";

import {
    FounderRealityBeacon
} from "../founder/FounderRealityBeacon";

import {
    RealityConsciousAtmosphere
} from "../atmosphere/RealityConsciousAtmosphere";

import {
    RealityWeatherIntelligenceLayer
} from "../atmosphere/RealityWeatherIntelligenceLayer";

import {
    RealityCivilizationMemoryHorizon
} from "../civilization/memory/RealityCivilizationMemoryHorizon";

import {
    RealityWorldConsciousGeometry
} from "../conscious-geometry/RealityWorldConsciousGeometry";

import {
    MysticTempleVisualRealityLayer
} from "../../reality/visual/MysticTempleVisualRealityLayer";


/**
 * Publishes a DOM-level signal after the Reality scene
 * has actually mounted inside its owning R3F Canvas.
 *
 * This deliberately does not claim that assets are fully
 * loaded or that the GPU has presented the final pixels.
 */
function RealitySceneMountSignal() {
    const gl = useThree((state) => state.gl);
    const invalidate = useThree((state) => state.invalidate);

    useEffect(() => {
        const surface = gl.domElement.closest<HTMLElement>(
            '[data-reality-3d-surface="true"]'
        );

        if (!surface) {
            return;
        }

        surface.setAttribute(
            "data-mystic-living-reality-scene",
            "mounted"
        );

        // Request a frame after the scene has mounted.
        invalidate();

        return () => {
            if (
                surface.getAttribute(
                    "data-mystic-living-reality-scene"
                ) === "mounted"
            ) {
                surface.removeAttribute(
                    "data-mystic-living-reality-scene"
                );

                surface.removeAttribute(
                    "data-reality-3d-ready"
                );
            }
        };
    }, [gl, invalidate]);

    return null;
}


/**
 * MysticOS Living Reality 3D Scene
 */
export function MysticLivingReality3DScene() {

    const energy = 0.8;

    const energyField =
        new RealityEnergyFieldBindingRuntime()
            .bind(
                energy
            );

    return (

        <group>

            {/* Actual React Three Fiber scene mount signal */}

            <RealitySceneMountSignal />


            {/* Global Reality Atmosphere */}

            <MysticRealityAtmosphere />


            {/* Temple Civilization Foundation */}

            <MysticTempleEnvironment />

            <MysticTempleVisualRealityLayer />


            {/* Resonance Field */}

            <RealityAtmosphereResonanceProjection
                energy={0.8}
                lighting={0.9}
            />

            <RealityCivilizationMemoryHorizon />

            <RealityWorldConsciousGeometry />

            <RealityDynamicLightField
                energy={0.8}
                resonance={0.9}
            />

            <MysticRealityEnergyField />


            {/* Founder Spatial Presence */}

            <FounderRealityPresence3D />

            <FounderRealityBeacon
                presence={1}
            />


            {/* Living Energy */}

            <RealityEnergyFieldProjection
                field={energyField}
            />


            {/* Civilization Layer */}

            <RealityCivilizationWorldRenderer>

                <ProceduralEnvironmentRenderer>

                    <RealityAvatarPresenceRenderer
                        energy={energy}
                    />

                </ProceduralEnvironmentRenderer>

            </RealityCivilizationWorldRenderer>


            {/* Cosmic Reality */}

            <MysticCosmosStarField />

            <MysticNebulaResonanceField />

            <RealitySkyEvolutionLayer
                evolution={0.7}
            />

            <CivilizationAuraHorizon
                civilizationLevel={0.8}
            />

            <RealityConsciousAtmosphere
                consciousness={0.9}
            />

            <RealityWeatherIntelligenceLayer
                weatherState={0.8}
            />


            {/* Evolution Timeline */}

            <RealityEvolutionPath
                points={12}
            />

        </group>

    );

}
