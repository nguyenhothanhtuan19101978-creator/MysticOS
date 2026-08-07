import type {

    RepositoryIssueContract

} from "./RepositoryIssueContract";



export interface IssueIntelligenceContract {


    analyze(

        evidence:

            unknown

    ): RepositoryIssueContract[];
}