/**
 * MysticOS Founder Sanctum Atmosphere
 *
 * MCK-FOUNDER-SPACE-001.2
 *
 * Visual atmosphere layer.
 *
 * MUST NOT contain:
 * - runtime execution
 * - command logic
 * - governance decision
 */


export function FounderSanctumAtmosphere(){

    return (

        <div

            style={{

                position:"absolute",

                inset:0,

                pointerEvents:"none",

                background:
                    "radial-gradient(circle at center, rgba(120,90,255,0.18), transparent 65%)",

                zIndex:0

            }}

        />

    );

}