import { Furniture, Animal, GridPosition } from '@/types/game';
import furnitureData from '@/data/furniture.json';

export const GRID_SIZE = 3;

export const FURNITURE_CATALOG: Furniture[] = furnitureData as unknown as Furniture[];

export const ANIMAL_TYPES = [
  { name: 'Fluffy', color: '#FF8E53', moneyDropRate: 2 },
  { name: 'Whiskers', color: '#BA68C8', moneyDropRate: 3 },
  { name: 'Shadow', color: '#4DD0E1', moneyDropRate: 5 },
  { name: 'Mittens', color: '#81C784', moneyDropRate: 4 },
];

export function getPositionKey(position: GridPosition): string {
  return `${position.face || 'none'}-${position.x}-${position.y}-${position.z}`;
}

export function getAvailableFurniture(placedFurniture: Map<string, Furniture>, occupiedFurnitureIds: Set<string>): Furniture[] {
  const furniture: Furniture[] = [];
  
  placedFurniture.forEach((item) => {
    if (!occupiedFurnitureIds.has(item.id)) {
      furniture.push(item);
    }
  });
  
  return furniture;
}

export function selectAnimalForFurniture(furniture: Furniture): { name: string; color: string; moneyDropRate: number } | null {
  const hitRates = furniture.animalHitRates;
  
  // Safety check for furniture without animalHitRates
  if (!hitRates || typeof hitRates !== 'object') {
    return null;
  }
  
  const totalWeight = Object.values(hitRates).reduce((sum, weight) => sum + weight, 0);
  
  if (totalWeight === 0) return null;
  
  let random = Math.random() * totalWeight;
  
  for (const [animalName, weight] of Object.entries(hitRates)) {
    random -= weight;
    if (random <= 0) {
      const animalType = ANIMAL_TYPES.find(a => a.name === animalName);
      return animalType || null;
    }
  }
  
  return null;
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

export function createAnimalForFurniture(furniture: Furniture): Animal | null {
  const animalType = selectAnimalForFurniture(furniture);
  
  if (!animalType || !furniture.position) return null;
  
  return {
    id: `animal-${Date.now()}-${Math.random()}`,
    name: animalType.name,
    color: animalType.color,
    position: furniture.position,
    visitStartTime: Date.now(),
    moneyDropRate: animalType.moneyDropRate,
    furnitureId: furniture.id,
  };
}

export function getIsometricPosition(x: number, y: number, z: number) {
  const tileWidth = 60;
  const tileHeight = 30;
  
  // Isometric projection for 3D cube
  const isoX = (x - z) * (tileWidth / 2);
  const isoY = (x + z) * (tileHeight / 2) - y * tileHeight;
  
  return { x: isoX, y: isoY };
}

export function getOccupiedPositions(furniture: Furniture, basePosition: GridPosition): string[] {
  const positions: string[] = [];
  const { width, height } = furniture.size;
  
  for (let dx = 0; dx < width; dx++) {
    for (let dy = 0; dy < height; dy++) {
      const pos: GridPosition = {
        x: basePosition.x + dx,
        y: basePosition.y + dy,
        z: basePosition.z,
        face: basePosition.face,
      };
      positions.push(getPositionKey(pos));
    }
  }
  
  return positions;
}

export function canPlaceFurniture(
  furniture: Furniture, 
  position: GridPosition, 
  placedFurniture: Map<string, Furniture>
): boolean {
  const { width, height } = furniture.size;
  
  // Check placement type matches the face
  if (furniture.placementType === 'floor' && position.face !== 'floor') {
    return false;
  }
  if (furniture.placementType === 'wall' && position.face === 'floor') {
    return false;
  }
  
  // Check if furniture fits within grid bounds
  if (position.x + width > GRID_SIZE || position.y + height > GRID_SIZE) {
    return false;
  }
  
  // Check if all required tiles are free
  const occupiedPositions = getOccupiedPositions(furniture, position);
  const allFree = occupiedPositions.every(key => !placedFurniture.has(key));
  
  if (!allFree) return false;
  
  // For floor items with wallHeight, check if wall space above is free
  if (furniture.placementType === 'floor' && furniture.wallHeight && furniture.wallHeight > 0) {
    // Check left wall
    for (let dx = 0; dx < width; dx++) {
      for (let dz = 0; dz < furniture.wallHeight; dz++) {
        const leftWallPos: GridPosition = {
          x: position.x + dx,
          y: dz,
          z: position.z,
          face: 'left',
        };
        if (placedFurniture.has(getPositionKey(leftWallPos))) {
          return false;
        }
      }
    }
    
    // Check right wall
    for (let dy = 0; dy < height; dy++) {
      for (let dz = 0; dz < furniture.wallHeight; dz++) {
        const rightWallPos: GridPosition = {
          x: position.x,
          y: position.y + dy,
          z: dz,
          face: 'right',
        };
        if (placedFurniture.has(getPositionKey(rightWallPos))) {
          return false;
        }
      }
    }
  }
  
  return true;
}
