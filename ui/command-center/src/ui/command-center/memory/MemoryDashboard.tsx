import {
  MysticMemoryCapabilityService,
} from "../../../core/memory/MysticMemoryCapabilityService";


const memoryService =
  new MysticMemoryCapabilityService();


interface Props {
  onClose: () => void;
}


export function MemoryDashboard({
  onClose,
}: Props) {


  const capabilities =
    memoryService.getCapabilities();



  return (

    <section
      style={{
        padding: "24px",
        width: "100%",
      }}
    >

      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
        }}
      >

        <h2>
          SYSTEM MEMORY
        </h2>


        <button
          type="button"
          onClick={onClose}
          style={{
            padding: "8px 14px",
            cursor: "pointer",
          }}
        >
          Close
        </button>


      </header>



      <div>

        {
          capabilities.map(
            capability => (

              <article
                key={
                  capability.id
                }
                style={{
                  marginBottom:
                    "16px",

                  padding:
                    "16px",

                  border:
                    "1px solid #333",
                }}
              >

                <h3>
                  {
                    capability.name
                  }
                </h3>


                <div>
                  Domain:
                  {" "}
                  {
                    capability.domain
                  }
                </div>


                <div>
                  Status:
                  {" "}
                  {
                    capability.status
                  }
                </div>


                <p>
                  {
                    capability.description
                  }
                </p>


                {
                  capability.evidence &&

                  <small>
                    Evidence:
                    {" "}
                    {
                      capability.evidence
                    }
                  </small>
                }


              </article>

            )
          )
        }

      </div>


    </section>

  );

}