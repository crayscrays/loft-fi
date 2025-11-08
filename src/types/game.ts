export interface GridPosition {
  x: number;
  y: number;
  z: number;
  face?: 'left' | 'right' | 'floor'; // Track which face the position is on
}

export interface Furniture {
  id: string;
  name: string;
  description: string;
  cost: number;
  color: string;
  attractiveness: number;
  size: { width: number; height: number }; // Grid tiles occupied (e.g., 1x1, 2x1)
  image: string; // Path to image or emoji
  placementType: 'wall' | 'floor'; // Where the furniture can be placed
  needsMirroring: boolean; // Whether to flip the image on left wall
  wallHeight?: number; // How many wall tiles above this floor item (for floor items that extend upward)
  position?: GridPosition;
  animalHitRates: { [animalName: string]: number }; // probability weights for each animal type
  category: 'furniture' | 'walls' | 'land' | 'backdrop';
}

export interface Animal {
  id: string;
  name: string;
  color: string;
  position: GridPosition;
  visitStartTime: number;
  moneyDropRate: number;
  furnitureId: string; // which furniture they're visiting
}

export interface GameState {
  currency: number;
  furniture: Furniture[];
  placedFurniture: Map<string, Furniture>;
  animals: Animal[];
  lastVisitCheck: number;
}
