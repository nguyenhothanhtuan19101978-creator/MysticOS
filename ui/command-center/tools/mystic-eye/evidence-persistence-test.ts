/**
 * Mystic Eye Evidence Persistence Test
 *
 * MXA-EYE-015.A.4
 */

import { RuntimeSignalCollector } from "./runtime/RuntimeSignalCollector";
import { RuntimeEvidenceBridge } from "./bridge/RuntimeEvidenceBridge";
import { EvidencePersistenceConnector } from "./connectors/EvidencePersistenceConnector";


const collector =
    new RuntimeSignalCollector();


const bridge =
    new RuntimeEvidenceBridge();


const connector =
    new EvidencePersistenceConnector();



const signal =
    collector.collect();



const evidence =
    bridge.capture(
        signal
    );



const persisted =
    connector.persist(
        evidence
    );



console.log(
    "👁️ Mystic Eye Evidence Persistence"
);


console.log(
    JSON.stringify(
        persisted,
        null,
        2
    )
);
