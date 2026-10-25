interface Props {
  state?: string;

  intensity?: number;
}

export function TempleDynamicLight({
  state = "LIVING_ATMOSPHERE",

  intensity = 1,
}: Props) {
  return (
    <div
      data-temple-light="true"

      data-light-state={state}

      data-intensity={intensity}
    ></div>
  );
}
