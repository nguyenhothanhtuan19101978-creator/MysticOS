// src/ui/temple/intelligence/TempleIntelligenceBinding.ts


import type {

    IntelligenceRoom

} from "./IntelligenceRoom";





export class TempleIntelligenceBinding {



    private rooms:

    IntelligenceRoom[] = [];





    register(

        room:IntelligenceRoom

    ){


        this.rooms.push(room);


    }






    getRoom(

        roomId:string

    ){


        return this.rooms.find(

            room =>

            room.roomId === roomId

        );


    }





    getAll(){


        return this.rooms;


    }


}