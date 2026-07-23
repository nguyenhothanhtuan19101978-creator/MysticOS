import type {
  WorldNode
} from "./WorldNode";


import {
  Portal
} from "./Portal";


import {
  worldGraph
} from "./WorldGraph";



export function registerWorld(){



  const commandCenter: WorldNode = {


    id:
    "command-center",


    title:
    "Command Center",


    icon:
    "🏛️",


    type:
    "space",


    scene:
    "command",


    position:{

      x:0,

      y:0,

      z:0

    },


    portals:[


      new Portal(

        "knowledge-galaxy",

        "Knowledge Galaxy",

        "📚",

        "knowledge-galaxy"

      ),


      new Portal(

        "ai-council",

        "AI Council",

        "🤖",

        "ai-council"

      ),


      new Portal(

        "intelligence-space",

        "Intelligence Space",

        "🧠",

        "intelligence-space"

      )


    ]


  };





  const knowledgeGalaxy: WorldNode = {


    id:
    "knowledge-galaxy",


    title:
    "Knowledge Galaxy",


    icon:
    "🌌",


    type:
    "space",


    scene:
    "knowledge",


    position:{

      x:20,

      y:0,

      z:0

    },


    portals:[


      new Portal(

        "command-center",

        "Command Center",

        "🏛️",

        "command-center"

      ),


      new Portal(

        "legacy-library",

        "Legacy Library",

        "📜",

        "legacy-library"

      )


    ]


  };





  const aiCouncil: WorldNode = {


    id:
    "ai-council",


    title:
    "AI Council",


    icon:
    "🤖",


    type:
    "space",


    scene:
    "council",


    position:{

      x:-20,

      y:0,

      z:0

    },


    portals:[


      new Portal(

        "command-center",

        "Command Center",

        "🏛️",

        "command-center"

      ),


      new Portal(

        "intelligence-space",

        "Intelligence Space",

        "🧠",

        "intelligence-space"

      )


    ]


  };





  const legacyLibrary: WorldNode = {


    id:
    "legacy-library",


    title:
    "Legacy Library",


    icon:
    "📜",


    type:
    "space",


    scene:
    "library",


    position:{

      x:0,

      y:0,

      z:20

    },


    portals:[


      new Portal(

        "knowledge-galaxy",

        "Knowledge Galaxy",

        "📚",

        "knowledge-galaxy"

      ),


      new Portal(

        "command-center",

        "Command Center",

        "🏛️",

        "command-center"

      )


    ]


  };





  const intelligenceSpace: WorldNode = {


    id:
    "intelligence-space",


    title:
    "Intelligence Space",


    icon:
    "🧠",


    type:
    "space",


    scene:
    "intelligence",


    position:{

      x:0,

      y:0,

      z:-20

    },


    portals:[


      new Portal(

        "command-center",

        "Command Center",

        "🏛️",

        "command-center"

      ),


      new Portal(

        "ai-council",

        "AI Council",

        "🤖",

        "ai-council"

      )


    ]


  };





  worldGraph.addNode(
    commandCenter
  );


  worldGraph.addNode(
    knowledgeGalaxy
  );


  worldGraph.addNode(
    aiCouncil
  );


  worldGraph.addNode(
    legacyLibrary
  );


  worldGraph.addNode(
    intelligenceSpace
  );



  console.log(
    "🌌 MysticOS World Registered"
  );


}