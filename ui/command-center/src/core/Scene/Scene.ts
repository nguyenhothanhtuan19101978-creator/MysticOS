export interface Scene {
  id: string;
  title: string;

  enter(): void;

  exit(): void;
}