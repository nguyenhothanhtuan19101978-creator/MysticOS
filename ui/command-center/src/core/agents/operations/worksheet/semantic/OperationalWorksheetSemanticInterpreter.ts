import type {
    OperationalWorksheetSemanticFact
} from "./OperationalWorksheetSemanticFact";

export class OperationalWorksheetSemanticInterpreter {

    interpret(
        agentId:string,
        worksheetName:string,
        record:Record<string,string>
    ):OperationalWorksheetSemanticFact[] {

        return Object.entries(record).map(
            ([field,value],index) => ({

                factId:
                    "semantic-"+Date.now()+"-"+index,

                field,

                semanticType:
                    this.resolveType(field),

                value

            })
        );

    }

    private resolveType(
        field:string
    ):string {

        const normalized =
            field.trim().toUpperCase();

        if (
            normalized.includes("GXB") ||
            normalized.includes("GIá»œ")
        ) {
            return "TIME";
        }

        if (
            normalized.includes("XE")
        ) {
            return "VEHICLE";
        }

        if (
            normalized.includes("LÃI XE") ||
            normalized.includes("TAI XE") ||
            normalized.includes("TÃ€I Xáº¾")
        ) {
            return "DRIVER";
        }

        if (
            normalized.includes("ÄIá»†N THOáº I") ||
            normalized.includes("PHONE")
        ) {
            return "PHONE";
        }

        if (
            normalized.includes("TUYáº¾N") ||
            normalized.includes("ROUTE")
        ) {
            return "ROUTE";
        }

        return "UNKNOWN";

    }

}
