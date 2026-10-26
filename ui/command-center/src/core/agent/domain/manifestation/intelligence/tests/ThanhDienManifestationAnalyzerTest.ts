/**
 * MCK-VISUAL-IDENTITY-002
 *
 * Thanh Dien Manifestation Analyzer Test
 */


import {
    ThanhDienManifestationAnalyzer
} from "../ThanhDienManifestationAnalyzer";


import {
    ThanhDienManifestationIntelligenceAdapter
} from "../adapters/ThanhDienManifestationIntelligenceAdapter";


const runtimeMock = {

    getProfile() {

        return {

            manifestation: {

                identityId:
                    "thanh-dien",

                manifestationName:
                    "Thanh Dien",

                symbolicForm:
                    "mystic-presence"

            }

        };

    },


    getCurrentState() {

        return "awakened";

    }

} as unknown as Parameters<ThanhDienManifestationAnalyzer["analyze"]>[0];



const analyzer =
    new ThanhDienManifestationAnalyzer();


const insight =
    analyzer.analyze(runtimeMock);



const adapter =
    new ThanhDienManifestationIntelligenceAdapter();


const visual =
    adapter.adapt(insight);



console.log(
    "Manifestation Intelligence Test:",
    {
        insight,
        visual
    }
);


if (
    visual.identityId !== "thanh-dien"
) {

    throw new Error(
        "Identity mismatch"
    );
}


console.log(
    "PASS"
);
