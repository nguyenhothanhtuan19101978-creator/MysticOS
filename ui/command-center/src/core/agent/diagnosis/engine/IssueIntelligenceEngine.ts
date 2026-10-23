import type {

    IssueIntelligenceContract

} from "../contract/IssueIntelligenceContract";


import type {

    RepositoryIssueContract

} from "../contract/RepositoryIssueContract";



export class IssueIntelligenceEngine

    implements IssueIntelligenceContract {



    analyze(

        evidence:

            any

    ): RepositoryIssueContract[] {



        const issues:

            RepositoryIssueContract[] = [];



        const signals:

            string[] =

            evidence?.findings ??

            [];



        for (const signal of signals) {


            issues.push({


                issueId:

                    `issue-${Date.now()}`,



                evidenceId:

                    evidence.evidenceId,



                category:

                    this.detectCategory(signal),



                severity:

                    this.detectSeverity(signal),



                title:

                    "Repository improvement signal detected",



                description:

                    signal,



                confidence:

                    evidence.confidence ?? 0.5,



                detectedAt:

                    Date.now()

            });
        }



        return issues;
    }




    private detectCategory(

        signal:

            string

    ) {


        const value =

            signal.toLowerCase();



        if (

            value.includes("architecture")

        ) {


            return "ARCHITECTURE";
        }



        if (

            value.includes("build")

        ) {


            return "BUILD";
        }



        if (

            value.includes("dependency")

        ) {


            return "DEPENDENCY";
        }



        return "QUALITY";
    }




    private detectSeverity(

        signal:

            string

    ) {


        const value =

            signal.toLowerCase();



        if (

            value.includes("critical")

        ) {


            return "CRITICAL";
        }



        if (

            value.includes("risk")

        ) {


            return "HIGH";
        }



        return "MEDIUM";
    }
}