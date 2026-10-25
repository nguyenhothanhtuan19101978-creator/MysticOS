import { MysticTempleIdentityRuntime } from "../runtime/MysticTempleIdentityRuntime";

interface Props {
  presence?: number;

  connection?: number;
}

export function MysticTempleIdentityProjection({
  presence = 0.9,

  connection = 0.9,
}: Props) {
  const temple = new MysticTempleIdentityRuntime().manifest(
    presence,

    connection,
  );

  return (
    <div
      data-temple-identity="true"

      data-temple-id={temple.templeId}

      data-temple-state={temple.identityState}
    >
      <span>{temple.templeName}</span>
    </div>
  );
}
