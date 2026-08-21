/**
 * MCK-ARCHITECTURE-GUARDIAN-002.8
 *
 * Architecture Constitution
 *
 * MysticOS Architectural Laws
 *
 */


export interface ArchitectureRule {


  id:string;


  name:string;


  description:string;


  from:string;


  forbidden:string[];


}




export const MYSTICOS_CONSTITUTION:
ArchitectureRule[] = [



  {


    id:
      "MCK-CONSTITUTION-001",


    name:
      "Brain Isolation",


    description:
      "Mystic Brain cannot depend on UI layer",


    from:
      "mystic-brain",


    forbidden:[

      "ui-system",

      "command-center"

    ]


  },





  {


    id:
      "MCK-CONSTITUTION-002",


    name:
      "Reality Isolation",


    description:
      "Reality 3D cannot depend on Brain",


    from:
      "reality-3d",


    forbidden:[

      "mystic-brain"

    ]


  },





  {


    id:
      "MCK-CONSTITUTION-003",


    name:
      "Eye Observation Rule",


    description:
      "Mystic Eye may observe all domains",


    from:
      "mystic-eye",


    forbidden:[]

  }




];