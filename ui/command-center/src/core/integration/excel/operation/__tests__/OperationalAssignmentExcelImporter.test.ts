import { describe, expect, it } from "vitest";
import {
    OperationalAssignmentExcelImporter
} from "../OperationalAssignmentExcelImporter";


describe(
    "OperationalAssignmentExcelImporter",
    () => {

        it(
            "maps Excel rows into OperationalAssignment domain objects",
            () => {

                const importer =
                    new OperationalAssignmentExcelImporter();


                const assignments =
                    importer.import([
                        {
                            id: "OA-001",
                            journey: "Founder Journey",
                            objective: "Validate exchange",
                            owner: "Founder",
                            domain: "DATA_EXCHANGE",
                            resource: "Excel,Repository",
                            status: "PLANNING"
                        }
                    ]);


                expect(
                    assignments
                ).toHaveLength(1);


                expect(
                    assignments[0]
                ).toMatchObject({

                    id: "OA-001",

                    journey:
                        "Founder Journey",

                    objective:
                        "Validate exchange",

                    owner:
                        "Founder",

                    domain:
                        "DATA_EXCHANGE",

                    resource: [
                        "Excel",
                        "Repository"
                    ],

                    status:
                        "PLANNING",

                    evidenceRequired:
                        false,

                    source:
                        "EXCEL"

                });

            }
        );

    }
);
