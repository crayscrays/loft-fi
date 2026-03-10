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
  size: { width: number; height: number; depth: number }; // Grid tiles occupied in 3D (e.g., 1x1x1, 2x1x1)
  menuImage?: string; // Path to image shown in menus/catalogs
  assetImage?: string; // Path to the in-room asset used for rendering
  image?: string; // Deprecated: legacy image path
  placementType: 'wall' | 'floor'; // Where the furniture can be placed
  furnitureBase?: 'wall-based' | 'floor-based'; // Category: wall-based occupies 3D cube space, floor-based requires floor (optional for backward compatibility)
  needsMirroring: boolean; // Whether to flip the image on left wall
  wallHeight?: number; // How many wall tiles above this floor item (for floor items that extend upward)
  position?: GridPosition;
  animalHitRates: { [animalName: string]: number }; // probability weights for each animal type (legacy, now using preferences)
  capacity?: number; // How many cats can use this item at once (default: 1)
}

export interface Animal {
  id: string;
  name: string;
  color: string;
  position: GridPosition;
  visitStartTime: number; // when they arrived
  leaveTime: number; // when they should leave
  moneyDropRate: number;
  furnitureId: string; // which furniture they're visiting
  power: number; // for conflict resolution
}

export interface GameState {
  currency: number;
  furniture: Furniture[];
  placedFurniture: Map<string, Furniture>;
  animals: Animal[];
  lastVisitCheck: number;
  activeBackdropColor: string;
  activeWallImage: string;
  activeGroundImage: string;
  currentFoodLevel: number; // 0-100
  currentFoodType: 'Kibble' | 'Wet Food' | 'Treats' | null;
  lastFoodUpdate: number; // timestamp of last food update
}
