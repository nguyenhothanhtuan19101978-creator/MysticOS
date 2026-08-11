export type CivilizationVisualizationStatus =
    "ACTIVE"
    |
    "STABLE"
    |
    "PROTECTED"
    |
    "OBSERVING";


export interface CivilizationVisualizationContract {


    civilizationId:
        string;


    awarenessStatus:
        CivilizationVisualizationStatus;


    governanceStatus:
        CivilizationVisualizationStatus;


    evolutionStatus:
        CivilizationVisualizationStatus;


    memoryStatus:
        CivilizationVisualizationStatus;


}
