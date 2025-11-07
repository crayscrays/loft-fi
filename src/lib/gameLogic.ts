import { Furniture, Animal, GridPosition } from '@/types/game';

export const GRID_SIZE = 3;

export const FURNITURE_CATALOG: Furniture[] = [
  { 
    id: 'cushion', 
    name: 'Cushion', 
    description: 'Soft and cozy spot',
    cost: 10, 
    color: '#FF6B6B', 
    attractiveness: 1,
    size: { width: 1, height: 1 },
    animalHitRates: { 'Fluffy': 5, 'Whiskers': 3, 'Shadow': 1, 'Mittens': 2 }
  },
  { 
    id: 'box', 
    name: 'Box', 
    description: 'Perfect hiding spot',
    cost: 20, 
    color: '#4ECDC4', 
    attractiveness: 2,
    size: { width: 1, height: 1 },
    animalHitRates: { 'Fluffy': 2, 'Whiskers': 5, 'Shadow': 3, 'Mittens': 4 }
  },
  { 
    id: 'bed', 
    name: 'Bed', 
    description: 'Comfy sleeping area',
    cost: 50, 
    color: '#95E1D3', 
    attractiveness: 3,
    size: { width: 2, height: 1 },
    animalHitRates: { 'Fluffy': 3, 'Whiskers': 2, 'Shadow': 5, 'Mittens': 3 }
  },
  { 
    id: 'tower', 
    name: 'Tower', 
    description: 'Tall climbing structure',
    cost: 100, 
    color: '#F38181', 
    attractiveness: 4,
    size: { width: 1, height: 2 },
    animalHitRates: { 'Fluffy': 1, 'Whiskers': 4, 'Shadow': 2, 'Mittens': 5 }
  },
  { 
    id: 'house', 
    name: 'House', 
    description: 'Spacious private home',
    cost: 200, 
    color: '#AA96DA', 
    attractiveness: 5,
    size: { width: 2, height: 2 },
    animalHitRates: { 'Fluffy': 4, 'Whiskers': 5, 'Shadow': 4, 'Mittens': 5 }
  },
  { 
    id: 'mat', 
    name: 'Mat', 
    description: 'Simple resting place',
    cost: 15, 
    color: '#FFB347', 
    attractiveness: 1,
    size: { width: 1, height: 1 },
    animalHitRates: { 'Fluffy': 4, 'Whiskers': 2, 'Shadow': 2, 'Mittens': 3 }
  },
  { 
    id: 'scratcher', 
    name: 'Scratcher', 
    description: 'Essential scratching post',
    cost: 35, 
    color: '#8E7CC3', 
    attractiveness: 2,
    size: { width: 1, height: 1 },
    animalHitRates: { 'Fluffy': 3, 'Whiskers': 4, 'Shadow': 1, 'Mittens': 5 }
  },
  { 
    id: 'tunnel', 
    name: 'Tunnel', 
    description: 'Fun play tunnel',
    cost: 45, 
    color: '#6ECBCE', 
    attractiveness: 3,
    size: { width: 2, height: 1 },
    animalHitRates: { 'Fluffy': 2, 'Whiskers': 3, 'Shadow': 5, 'Mittens': 2 }
  },
  { 
    id: 'tree', 
    name: 'Tree', 
    description: 'Natural climbing tree',
    cost: 120, 
    color: '#77B55A', 
    attractiveness: 4,
    size: { width: 1, height: 2 },
    animalHitRates: { 'Fluffy': 2, 'Whiskers': 5, 'Shadow': 1, 'Mittens': 4 }
  },
  { 
    id: 'palace', 
    name: 'Palace', 
    description: 'Luxurious royal palace',
    cost: 250, 
    color: '#E8A87C', 
    attractiveness: 5,
    size: { width: 2, height: 2 },
    animalHitRates: { 'Fluffy': 5, 'Whiskers': 4, 'Shadow': 3, 'Mittens': 5 }
  },
  { 
    id: 'hammock', 
    name: 'Hammock', 
    description: 'Relaxing swing bed',
    cost: 60, 
    color: '#C96480', 
    attractiveness: 3,
    size: { width: 2, height: 1 },
    animalHitRates: { 'Fluffy': 4, 'Whiskers': 3, 'Shadow': 2, 'Mittens': 3 }
  },
  { 
    id: 'perch', 
    name: 'Perch', 
    description: 'High observation spot',
    cost: 80, 
    color: '#B4A7D6', 
    attractiveness: 3,
    size: { width: 1, height: 1 },
    animalHitRates: { 'Fluffy': 1, 'Whiskers': 4, 'Shadow': 3, 'Mittens': 2 }
  },
];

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
  
  // Check if furniture fits within grid bounds
  if (position.x + width > GRID_SIZE || position.y + height > GRID_SIZE) {
    return false;
  }
  
  // Check if all required tiles are free
  const occupiedPositions = getOccupiedPositions(furniture, position);
  return occupiedPositions.every(key => !placedFurniture.has(key));
}
