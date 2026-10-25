/**
 * MysticOS Command Intent Contract
 *
 * MCK-UI-REALITY-008
 *
 * Defines user intention entering runtime boundary.
 */


export interface CommandIntent {


    id:
        string;


    action:
        string;


    source:
        string;


    createdAt:
        number;



    metadata?:
        Record<string, unknown>;

}