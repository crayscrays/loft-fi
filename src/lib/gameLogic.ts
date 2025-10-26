import { Furniture, Animal, GridPosition, SurfaceType } from '@/types/game';

export const GRID_SIZE = 3;

export const FURNITURE_CATALOG: Furniture[] = [
  { id: 'cushion', name: 'Cushion', cost: 10, color: '#FF6B6B', attractiveness: 1 },
  { id: 'box', name: 'Box', cost: 20, color: '#4ECDC4', attractiveness: 2 },
  { id: 'bed', name: 'Bed', cost: 50, color: '#95E1D3', attractiveness: 3 },
  { id: 'tower', name: 'Tower', cost: 100, color: '#F38181', attractiveness: 4 },
  { id: 'house', name: 'House', cost: 200, color: '#AA96DA', attractiveness: 5 },
];

export const ANIMAL_TYPES = [
  { name: 'Fluffy', color: '#FF8E53', moneyDropRate: 2 },
  { name: 'Whiskers', color: '#BA68C8', moneyDropRate: 3 },
  { name: 'Shadow', color: '#4DD0E1', moneyDropRate: 5 },
  { name: 'Mittens', color: '#81C784', moneyDropRate: 4 },
];

export function getPositionKey(position: GridPosition): string {
  return `${position.surface}-${position.row}-${position.col}`;
}

export function getEmptyPositions(placedFurniture: Map<string, Furniture>): GridPosition[] {
  const positions: GridPosition[] = [];
  const surfaces: SurfaceType[] = ['floor', 'leftWall', 'rightWall'];
  
  surfaces.forEach(surface => {
    for (let row = 0; row < GRID_SIZE; row++) {
      for (let col = 0; col < GRID_SIZE; col++) {
        const pos = { surface, row, col };
        if (!placedFurniture.has(getPositionKey(pos))) {
          positions.push(pos);
        }
      }
    }
  });
  
  return positions;
}

export function calculateAttractiveness(placedFurniture: Map<string, Furniture>): number {
  let total = 0;
  placedFurniture.forEach(furniture => {
    total += furniture.attractiveness;
  });
  return total;
}

export function shouldSpawnAnimal(attractiveness: number): boolean {
  const chance = Math.min(attractiveness * 0.05, 0.8);
  return Math.random() < chance;
}

export function createRandomAnimal(position: GridPosition): Animal {
  const animalType = ANIMAL_TYPES[Math.floor(Math.random() * ANIMAL_TYPES.length)];
  return {
    id: `animal-${Date.now()}-${Math.random()}`,
    name: animalType.name,
    color: animalType.color,
    position,
    visitStartTime: Date.now(),
    moneyDropRate: animalType.moneyDropRate,
  };
}

export function getIsometricPosition(surface: SurfaceType, row: number, col: number) {
  const tileWidth = 60;
  const tileHeight = 30;
  
  let x = 0;
  let y = 0;
  
  if (surface === 'floor') {
    x = (col - row) * (tileWidth / 2);
    y = (col + row) * (tileHeight / 2);
  } else if (surface === 'leftWall') {
    // Left wall: starts from left edge of floor, goes up
    x = -(GRID_SIZE - 1) * (tileWidth / 2) + col * (tileWidth / 2);
    y = (GRID_SIZE - 1) * (tileHeight / 2) - col * (tileHeight / 2) - row * tileHeight;
  } else if (surface === 'rightWall') {
    // Right wall: starts from right edge of floor, goes up
    x = (GRID_SIZE - 1) * (tileWidth / 2) - col * (tileWidth / 2);
    y = (GRID_SIZE - 1) * (tileHeight / 2) - col * (tileHeight / 2) - row * tileHeight;
  }
  
  return { x, y };
}
