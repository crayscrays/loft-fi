export type SurfaceType = 'floor' | 'leftWall' | 'rightWall';

export interface GridPosition {
  surface: SurfaceType;
  row: number;
  col: number;
}

export interface Furniture {
  id: string;
  name: string;
  cost: number;
  color: string;
  attractiveness: number;
  position?: GridPosition;
}

export interface Animal {
  id: string;
  name: string;
  color: string;
  position: GridPosition;
  visitStartTime: number;
  moneyDropRate: number;
}

export interface GameState {
  currency: number;
  furniture: Furniture[];
  placedFurniture: Map<string, Furniture>;
  animals: Animal[];
  lastVisitCheck: number;
}
