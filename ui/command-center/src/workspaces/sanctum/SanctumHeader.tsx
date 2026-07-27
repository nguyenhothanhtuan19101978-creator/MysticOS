export default function SanctumHeader(){

  return (

    <header
      className="
        w-full
        px-6
        py-5
        border-b
        bg-background
      "
    >

      <div
        className="
          flex
          items-center
          justify-between
        "
      >

        {/* Identity */}
        <div>

          <h1
            className="
              text-2xl
              font-semibold
            "
          >
            Sanctum
          </h1>


          <p
            className="
              text-sm
              text-muted-foreground
              mt-1
            "
          >
            Founder Command Chamber
          </p>

        </div>



        {/* Status */}
        <div
          className="
            flex
            items-center
            gap-3
            text-sm
          "
        >

          <span
            className="
              h-2
              w-2
              rounded-full
              bg-green-500
            "
          />


          <span>
            System Ready
          </span>

        </div>


      </div>


    </header>

  );

}