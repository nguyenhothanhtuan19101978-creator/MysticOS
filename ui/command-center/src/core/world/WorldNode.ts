export interface WorldNode {
  id: string;
  title: string;
  description?: string;

  position: {
    x: number;
    y: number;
    z: number;
  };

  scene: string;
}