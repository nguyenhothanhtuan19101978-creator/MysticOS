import { worldGraph } from "./WorldGraph";
import type { WorldNode } from "./types";


const worlds: WorldNode[] = [

  {
    id: "command-center",

    title: "Command Center",

    icon: "🏛",

    type: "space",

    scene: "CommandCenterScene",

    position: {
      x: 0,
      y: 0,
      z: 0
    },

    portals: [
      "knowledge-galaxy",
      "ai-council",
      "legacy-library"
    ]
  },


  {
    id: "knowledge-galaxy",

    title: "Knowledge Galaxy",

    icon: "🧠",

    type: "space",

    scene: "KnowledgeGalaxyScene",

    position: {
      x: 100,
      y: 0,
      z: 0
    },

    portals: [
      "command-center",
      "legacy-library"
    ]
  },


  {
    id: "ai-council",

    title: "AI Council Chamber",

    icon: "🤖",

    type: "space",

    scene: "AICouncilScene",

    position: {
      x: 0,
      y: 100,
      z: 0
    },

    portals: [
      "command-center",
      "knowledge-galaxy"
    ]
  },


  {
    id: "legacy-library",

    title: "Legacy Library",

    icon: "📚",

    type: "space",

    scene: "LegacyLibraryScene",

    position: {
      x: -100,
      y: 0,
      z: 0
    },

    portals: [
      "command-center",
      "knowledge-galaxy"
    ]
  },


  {
    id: "simulation-world",

    title: "Simulation World",

    icon: "🌌",

    type: "space",

    scene: "SimulationScene",

    position: {
      x: 0,
      y: -100,
      z: 0
    },

    portals: [
      "command-center"
    ]
  },


  {
    id: "intelligence-center",

    title: "Intelligence Center",

    icon: "🔮",

    type: "space",

    scene: "IntelligenceCenterScene",

    position: {
      x: 200,
      y: 100,
      z: 0
    },

    portals: [
      "command-center",
      "ai-council"
    ]
  }

];


// Register tất cả không gian vào WorldGraph

export function registerWorld(){

  worlds.forEach(
    (world)=>{

      worldGraph.addNode(world);

    }
  );


  console.log(
    "🌌 MysticOS Spatial World Registered:",
    worlds.length,
    "spaces"
  );

}