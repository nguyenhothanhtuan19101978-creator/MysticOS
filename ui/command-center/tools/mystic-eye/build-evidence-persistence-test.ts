/**
 * Mystic Eye Build Evidence Persistence Test
 *
 * MXA-EYE-016.A.4
 */

import { BuildEvidenceCollector }
from "./build/BuildEvidenceCollector";

import { EvidencePersistenceConnector }
from "./connectors/EvidencePersistenceConnector";


const collector =
    new BuildEvidenceCollector();


const connector =
    new EvidencePersistenceConnector();



const evidence =
    collector.collect(
        "PASS"
    );



const persisted =
    connector.persist(
        evidence
    );



console.log(
    "👁️ Mystic Eye Build Evidence Persistence"
);


console.log(
    JSON.stringify(
        persisted,
        null,
        2
    )
);
