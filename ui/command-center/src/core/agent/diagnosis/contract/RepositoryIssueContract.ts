export type RepositoryIssueSeverity =

    "LOW" |
    "MEDIUM" |
    "HIGH" |
    "CRITICAL";



export type RepositoryIssueCategory =

    "ARCHITECTURE" |
    "BUILD" |
    "DEPENDENCY" |
    "PERFORMANCE" |
    "QUALITY";



export interface RepositoryIssueContract {


    issueId:

        string;



    evidenceId:

        string;



    category:

        RepositoryIssueCategory;



    severity:

        RepositoryIssueSeverity;



    title:

        string;



    description:

        string;



    confidence:

        number;



    detectedAt:

        number;
}