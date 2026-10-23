import {
  createPortal
} from "../core/world/createPortal";



type MenuItem = {

  id:string;

  title:string;

  icon:string;

};



const menuItems:MenuItem[] = [


  {
    id:"command-center",
    title:"Command Center",
    icon:"🏛️"
  },


  {
    id:"knowledge-galaxy",
    title:"Knowledge Galaxy",
    icon:"📚"
  },


  {
    id:"ai-council",
    title:"AI Council",
    icon:"🤖"
  },


  {
    id:"intelligence-space",
    title:"Intelligence Space",
    icon:"🧠"
  },


  {
    id:"legacy-library",
    title:"Legacy Library",
    icon:"📜"
  }


];



export default function Sidebar(){



  function enterSpace(
    id:string
  ){


    const portal =
      createPortal(id);



    portal.travel(
      id
    );


  }



  return (

    <aside>


      <h2>
        MysticOS
      </h2>



      <nav>


        {
          menuItems.map(

            item => (


              <button

                key={
                  item.id
                }


                onClick={()=>{

                  enterSpace(
                    item.id
                  );

                }}


              >


                <span>

                  {
                    item.icon
                  }

                </span>


                {" "}


                <span>

                  {
                    item.title
                  }

                </span>


              </button>


            )

          )

        }


      </nav>


    </aside>

  );


}