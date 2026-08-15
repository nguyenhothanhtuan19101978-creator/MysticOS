import {
    OperationalWorksheetIngestionEngine
} from "../OperationalWorksheetIngestionEngine";

export function OperationalWorksheetIngestionTest(){

    const engine =
        new OperationalWorksheetIngestionEngine();

    const result =
        engine.ingest(

            "MYSTICOS-AGENT-OPERATION-001",

            "WORKBOOK-OPERATION-001",

            "BAO_LOC",

            [
                "TÃ i",
                "GXB",
                "Sá» XE",
                "TÃŠN LÃI XE",
                "ÄIá»†N THOáº I"
            ],

            [
                {
                    "TÃ i":"1",
                    "GXB":"06:00",
                    "Sá» XE":"50H28132",
                    "TÃŠN LÃI XE":"Nguyá»…n VÄƒn Äá»©c",
                    "ÄIá»†N THOáº I":"0972728879"
                }
            ]

        );

    if (
        result.agentId !==
        "MYSTICOS-AGENT-OPERATION-001"
    ) {

        throw new Error(
            "Operational agent identity invalid"
        );

    }

    if (
        result.status !==
        "INGESTED"
    ) {

        throw new Error(
            "Worksheet ingestion failed"
        );

    }

    if (
        result.recordCount !== 1
    ) {

        throw new Error(
            "Worksheet record count invalid"
        );

    }

    if (
        result.records[0]?.values["Sá» XE"] !==
        "50H28132"
    ) {

        throw new Error(
            "Worksheet vehicle data extraction failed"
        );

    }

    const emptyResult =
        engine.ingest(

            "MYSTICOS-AGENT-OPERATION-001",

            "WORKBOOK-OPERATION-001",

            "EMPTY",

            [],

            []

        );

    if (
        emptyResult.status !==
        "EMPTY"
    ) {

        throw new Error(
            "Empty worksheet handling failed"
        );

    }

    const rejectedResult =
        engine.ingest(

            "",

            "WORKBOOK-OPERATION-001",

            "INVALID",

            [],

            [
                {
                    "field":"value"
                }
            ]

        );

    if (
        rejectedResult.status !==
        "REJECTED"
    ) {

        throw new Error(
            "Invalid worksheet handling failed"
        );

    }

    return
        "Operational Worksheet Intelligence Ingestion PASS";

}
