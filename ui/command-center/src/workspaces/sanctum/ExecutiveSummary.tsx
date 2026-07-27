interface SummaryCardProps {

  title: string;

  value: string;

  description: string;

}



function SummaryCard({
  title,
  value,
  description,
}: SummaryCardProps){

  return (

    <div
      className="
        rounded-lg
        border
        p-5
        bg-background
      "
    >

      <h3
        className="
          text-sm
          font-medium
          text-muted-foreground
        "
      >
        {title}
      </h3>


      <div
        className="
          mt-2
          text-xl
          font-semibold
        "
      >
        {value}
      </div>


      <p
        className="
          mt-2
          text-sm
          text-muted-foreground
        "
      >
        {description}
      </p>


    </div>

  );

}



export default function ExecutiveSummary(){

  return (

    <section
      className="
        space-y-4
      "
    >

      <div>

        <h2
          className="
            text-lg
            font-semibold
          "
        >
          Executive Summary
        </h2>


        <p
          className="
            text-sm
            text-muted-foreground
          "
        >
          Current state overview of MysticOS
        </p>

      </div>



      <div
        className="
          grid
          grid-cols-1
          md:grid-cols-3
          gap-4
        "
      >

        <SummaryCard

          title="System"

          value="Online"

          description="Core services operational"

        />


        <SummaryCard

          title="Focus"

          value="Construction"

          description="Current development phase"

        />


        <SummaryCard

          title="Signals"

          value="Normal"

          description="No critical events detected"

        />


      </div>


    </section>

  );

}