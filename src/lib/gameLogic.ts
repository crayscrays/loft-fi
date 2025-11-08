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
  
  if (basePosition.face === 'floor') {
    // Floor items extend in x and z directions
    for (let dx = 0; dx < width; dx++) {
      for (let dz = 0; dz < height; dz++) {
        const pos: GridPosition = {
          x: basePosition.x + dx,
          y: 0,
          z: basePosition.z + dz,
          face: 'floor',
        };
        positions.push(getPositionKey(pos));
      }
    }
  } else {
    // Wall items extend in their respective directions
    for (let dx = 0; dx < width; dx++) {
      for (let dy = 0; dy < height; dy++) {
        const pos: GridPosition = {
          x: basePosition.x + (basePosition.face === 'left' ? 0 : dx),
          y: basePosition.y + dy,
          z: basePosition.z + (basePosition.face === 'left' ? dx : 0),
          face: basePosition.face,
        };
        positions.push(getPositionKey(pos));
      }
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
  
  console.log('=== Placement Check ===');
  console.log('Furniture:', furniture.name, 'at', position);
  console.log('Size:', width, 'x', height);
  
  // Check placement type matches the face
  if (furniture.placementType === 'floor' && position.face !== 'floor') {
    console.log('❌ Wrong placement type - floor item on wall');
    return false;
  }
  if (furniture.placementType === 'wall' && position.face === 'floor') {
    console.log('❌ Wrong placement type - wall item on floor');
    return false;
  }
  
  // Check if furniture fits within grid bounds
  if (position.face === 'floor') {
    if (position.x + width > GRID_SIZE || position.z + height > GRID_SIZE) {
      console.log('❌ Out of bounds - floor');
      return false;
    }
  } else {
    if (position.y + height > GRID_SIZE) {
      console.log('❌ Out of bounds - wall height');
      return false;
    }
    if (position.face === 'left' && position.z + width > GRID_SIZE) {
      console.log('❌ Out of bounds - left wall');
      return false;
    }
    if (position.face === 'right' && position.x + width > GRID_SIZE) {
      console.log('❌ Out of bounds - right wall');
      return false;
    }
  }
  
  // Check if all required tiles are free
  const occupiedPositions = getOccupiedPositions(furniture, position);
  console.log('Occupied positions:', occupiedPositions);
  const allFree = occupiedPositions.every(key => {
    const isFree = !placedFurniture.has(key);
    if (!isFree) console.log('❌ Position blocked:', key);
    return isFree;
  });
  
  if (!allFree) {
    console.log('❌ Some tiles occupied');
    return false;
  }
  
  // For floor items with wallHeight, check if wall space above is free
  if (furniture.placementType === 'floor' && furniture.wallHeight && furniture.wallHeight > 0) {
    console.log('Checking wallHeight collision for:', furniture.name, 'wallHeight:', furniture.wallHeight);
    
    // Check if this floor item would collide with anything on the left wall (x=0)
    if (position.x === 0) {
      console.log('Checking left wall collision...');
      for (let dz = 0; dz < height; dz++) {
        for (let wallY = 0; wallY < furniture.wallHeight; wallY++) {
          const leftWallPos: GridPosition = {
            x: 0,
            y: wallY,
            z: position.z + dz,
            face: 'left',
          };
          const key = getPositionKey(leftWallPos);
          if (placedFurniture.has(key)) {
            console.log('❌ Left wall blocked at:', key);
            return false;
          }
        }
      }
    }
    
    // Check if this floor item would collide with anything on the right wall (z=0)
    if (position.z === 0) {
      console.log('Checking right wall collision...');
      for (let dx = 0; dx < width; dx++) {
        for (let wallY = 0; wallY < furniture.wallHeight; wallY++) {
          const rightWallPos: GridPosition = {
            x: position.x + dx,
            y: wallY,
            z: 0,
            face: 'right',
          };
          const key = getPositionKey(rightWallPos);
          if (placedFurniture.has(key)) {
            console.log('❌ Right wall blocked at:', key);
            return false;
          }
        }
      }
    }
  }
  
  // For wall items, check if any floor items with wallHeight would block this position
  if (furniture.placementType === 'wall') {
    console.log('Checking if floor items block wall position:', position);
    let blocked = false;
    placedFurniture.forEach((placedItem) => {
      if (placedItem.placementType === 'floor' && placedItem.wallHeight && placedItem.wallHeight > 0 && placedItem.position) {
        const floorPos = placedItem.position;
        console.log('  Floor item:', placedItem.name, 'at', floorPos, 'size:', placedItem.size, 'wallHeight:', placedItem.wallHeight);
        
        // Check if this floor item blocks the wall position we're trying to place at
        if (position.face === 'left' && floorPos.x === 0) {
          // Left wall: check if z overlaps and y is within wallHeight
          const zInRange = position.z >= floorPos.z && position.z < floorPos.z + placedItem.size.height;
          console.log('    Left wall check: z=', position.z, 'range:', floorPos.z, 'to', floorPos.z + placedItem.size.height, 'inRange:', zInRange, 'y:', position.y, '<', placedItem.wallHeight);
          if (zInRange && position.y < placedItem.wallHeight) {
            console.log('    ❌ BLOCKED by', placedItem.name);
            blocked = true;
          }
        } else if (position.face === 'right' && floorPos.z === 0) {
          // Right wall: check if x overlaps and y is within wallHeight
          const xInRange = position.x >= floorPos.x && position.x < floorPos.x + placedItem.size.width;
          console.log('    Right wall check: x=', position.x, 'range:', floorPos.x, 'to', floorPos.x + placedItem.size.width, 'inRange:', xInRange, 'y:', position.y, '<', placedItem.wallHeight);
          if (xInRange && position.y < placedItem.wallHeight) {
            console.log('    ❌ BLOCKED by', placedItem.name);
            blocked = true;
          }
        }
      }
    });
    if (blocked) return false;
  }
  
  console.log('✅ Placement allowed');
  return true;
}
