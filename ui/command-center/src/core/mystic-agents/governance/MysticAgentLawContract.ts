export type MysticAgentPermission =

    "OBSERVE" |
    "LEARN" |
    "REASON" |
    "EXECUTE" |
    "EVOLVE";



export interface MysticAgentLawContract {


    agentId:

        string;



    permissions:

        MysticAgentPermission[];



    constitutionBound:

        boolean;



    governanceRequired:

        boolean;



    authoritySource:

        "CONSTITUTION";


}