// src/core/world-simulation/SimulationClock.ts


export class SimulationClock {


    private tick:number = 0;



    advance(){


        this.tick++;


        return this.tick;


    }





    current(){


        return this.tick;


    }


}