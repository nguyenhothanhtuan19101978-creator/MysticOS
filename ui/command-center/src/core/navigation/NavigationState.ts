// src/core/navigation/NavigationState.ts


export interface NavigationState {


    /**
     * Current location
     */
    currentSpace:string;



    /**
     * Previous location
     */
    previousSpace:
        string | null;



    /**
     * Travel history
     */
    history:string[];



    /**
     * Available portals
     */
    availablePortals:string[];



    /**
     * Last update timestamp
     */
    updatedAt:number;


}