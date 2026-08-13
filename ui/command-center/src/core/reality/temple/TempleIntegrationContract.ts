
export interface TempleIntegrationContract {

    templeId:string;

    worldState:
    "DORMANT"
    |
    "AWAKENING"
    |
    "ACTIVE"
    |
    "RESONATING";


    emotionalState:
    "CALM"
    |
    "CURIOUS"
    |
    "RESPONSIVE"
    |
    "CONNECTED";


    memoryAffinity:number;

    presenceLevel:number;

    lastInteraction:number;

}

