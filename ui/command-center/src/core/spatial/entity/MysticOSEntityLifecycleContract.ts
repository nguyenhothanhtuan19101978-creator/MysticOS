export interface MysticOSEntityLifecycleContract {


    entityId:string;


    state:
    "spawned"
    |
    "active"
    |
    "inactive"
    |
    "removed";


}
