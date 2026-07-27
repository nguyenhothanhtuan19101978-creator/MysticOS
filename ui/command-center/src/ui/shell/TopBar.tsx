export default function TopBar() {

  return (
    <header
      className="
        h-14
        w-full
        flex
        items-center
        justify-between
        px-6
        border-b
        bg-background
        shrink-0
      "
    >

      {/* Brand */}
      <div
        className="
          flex
          items-center
          gap-3
        "
      >

        <div
          className="
            h-8
            w-8
            rounded-lg
            flex
            items-center
            justify-center
            bg-primary
            text-primary-foreground
            font-bold
          "
        >
          M
        </div>


        <div
          className="
            flex
            flex-col
          "
        >

          <span
            className="
              text-sm
              font-semibold
            "
          >
            MysticOS
          </span>


          <span
            className="
              text-xs
              text-muted-foreground
            "
          >
            Founder Operating System
          </span>

        </div>

      </div>



      {/* System Status */}
      <div
        className="
          flex
          items-center
          gap-6
          text-sm
        "
      >

        <div
          className="
            flex
            items-center
            gap-2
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
            System Online
          </span>

        </div>



        {/* Founder Placeholder */}
        <div
          className="
            px-3
            py-1
            rounded-md
            border
            text-xs
          "
        >
          Founder
        </div>


      </div>

    </header>
  );
}