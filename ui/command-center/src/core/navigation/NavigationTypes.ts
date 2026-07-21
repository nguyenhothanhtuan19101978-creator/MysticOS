export interface NavigationNode {
  id: string;
  title: string;
  description?: string;
  position: {
    x: number;
    y: number;
  };
}