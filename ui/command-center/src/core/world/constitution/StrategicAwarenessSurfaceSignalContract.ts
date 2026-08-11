import type {
  StrategicAwarenessSurface
} from "./StrategicAwarenessSurfaceContract";


export type StrategicAwarenessSurfaceListener =
(
  surface: StrategicAwarenessSurface
) => void;



export interface StrategicAwarenessSurfaceSignal {

  /**
   * Subscribe awareness surface updates
   */
  subscribe(
    listener: StrategicAwarenessSurfaceListener
  ): () => void;



  /**
   * Current awareness surface snapshot
   */
  getSnapshot():
    StrategicAwarenessSurface;

}
