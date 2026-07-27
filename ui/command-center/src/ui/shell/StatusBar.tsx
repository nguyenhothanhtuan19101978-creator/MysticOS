export default function StatusBar() {

  return (

    <footer
      className="
        h-8
        w-full
        flex
        items-center
        justify-between
        px-5
        border-t
        bg-background
        shrink-0
        text-xs
        text-muted-foreground
      "
    >

      {/* System Identity */}
      <div
        className="
          flex
          items-center
          gap-3
        "
      >

        <span>
          MysticOS v0.1
        </span>


        <span>
          Construction Era
        </span>

      </div>



      {/* Runtime Status */}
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
          Core Ready
        </span>

      </div>


    </footer>

  );

}