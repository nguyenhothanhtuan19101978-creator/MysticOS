import {
    OperationalWorksheetSemanticInterpreter
} from "../OperationalWorksheetSemanticInterpreter";

export function OperationalWorksheetSemanticInterpreterTest(){

    const interpreter =
        new OperationalWorksheetSemanticInterpreter();

    const facts =
        interpreter.interpret(

            "MYSTICOS-AGENT-OPERATION-001",

            "BAO_LOC",

            {
                "GXB":"06:00",
                "Sá» XE":"50H28132",
                "TÃŠN LÃI XE":"Nguyá»…n VÄƒn Äá»©c",
                "ÄIá»†N THOáº I":"0972728879",
                "TUYáº¾N":"ÄÃ€ Láº T - Báº¢O Lá»˜C",
                "GHI CHÃš":"TEST"
            }

        );

    const time =
        facts.find(
            fact => fact.field === "GXB"
        );

    if (
        time?.semanticType !== "TIME"
    ) {
        throw new Error(
            "GXB semantic interpretation failed"
        );
    }

    const vehicle =
        facts.find(
            fact => fact.field === "Sá» XE"
        );

    if (
        vehicle?.semanticType !== "VEHICLE"
    ) {
        throw new Error(
            "Vehicle semantic interpretation failed"
        );
    }

    const driver =
        facts.find(
            fact => fact.field === "TÃŠN LÃI XE"
        );

    if (
        driver?.semanticType !== "DRIVER"
    ) {
        throw new Error(
            "Driver semantic interpretation failed"
        );
    }

    const phone =
        facts.find(
            fact => fact.field === "ÄIá»†N THOáº I"
        );

    if (
        phone?.semanticType !== "PHONE"
    ) {
        throw new Error(
            "Phone semantic interpretation failed"
        );
    }

    const route =
        facts.find(
            fact => fact.field === "TUYáº¾N"
        );

    if (
        route?.semanticType !== "ROUTE"
    ) {
        throw new Error(
            "Route semantic interpretation failed"
        );
    }

    const unknown =
        facts.find(
            fact => fact.field === "GHI CHÃš"
        );

    if (
        unknown?.semanticType !== "UNKNOWN"
    ) {
        throw new Error(
            "Unknown semantic field handling failed"
        );
    }

    if (
        facts.length !== 6
    ) {
        throw new Error(
            "Semantic fact count invalid"
        );
    }

    return
        "Operational Worksheet Semantic Interpretation PASS";

}
