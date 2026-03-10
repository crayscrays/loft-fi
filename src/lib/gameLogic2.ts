import { Furniture, Animal, GridPosition } from '@/types/game';
import furnitureData from '@/data/furniture.json';

export const GRID_SIZE = 2;

export const FURNITURE_CATALOG: Furniture[] = furnitureData as unknown as Furniture[];

export interface CatType {
  name: string;
  color: string;
  moneyDropRate: number;
  foodPreference: 'Kibble' | 'Wet Food' | 'Treats';
  eatingAmount: number;
  // New properties for visit logic
  baseVisitRatePerHour: number; // How often they visit per hour under normal conditions
  minAttraction: number; // Minimum total attraction needed to visit
  power: number; // For conflict resolution (higher = stronger)
  minStayMinutes: number;
  maxStayMinutes: number;
  itemPreferences: { [itemId: string]: number }; // Preference weights for items (0 = doesn't like, higher = likes more)
}

export const ANIMAL_TYPES: CatType[] = [
  { 
    name: 'Fluffy', 
    color: '#FF8E53', 
    moneyDropRate: 2, 
    foodPreference: 'Kibble', 
    eatingAmount: 5,
    baseVisitRatePerHour: 0.8,
    minAttraction: 2,
    power: 3,
    minStayMinutes: 10,
    maxStayMinutes: 30,
    itemPreferences: {} // Will be populated based on animalHitRates
  },
  { 
    name: 'Whiskers', 
    color: '#BA68C8', 
    moneyDropRate: 3, 
    foodPreference: 'Wet Food', 
    eatingAmount: 8,
    baseVisitRatePerHour: 0.6,
    minAttraction: 3,
    power: 4,
    minStayMinutes: 15,
    maxStayMinutes: 45,
    itemPreferences: {}
  },
  { 
    name: 'Shadow', 
    color: '#4DD0E1', 
    moneyDropRate: 5, 
    foodPreference: 'Treats', 
    eatingAmount: 10,
    baseVisitRatePerHour: 0.4,
    minAttraction: 5,
    power: 8,
    minStayMinutes: 20,
    maxStayMinutes: 60,
    itemPreferences: {}
  },
  { 
    name: 'Mittens', 
    color: '#81C784', 
    moneyDropRate: 4, 
    foodPreference: 'Kibble', 
    eatingAmount: 6,
    baseVisitRatePerHour: 0.7,
    minAttraction: 2.5,
    power: 5,
    minStayMinutes: 12,
    maxStayMinutes: 35,
    itemPreferences: {}
  },
];

// Food decay rates per second (percentage points)
export const FOOD_DECAY_RATES = {
  'Kibble': 0.02, // 0.02% per second = 2% per 100 seconds
  'Wet Food': 0.03, // 0.03% per second = 3% per 100 seconds
  'Treats': 0.05, // 0.05% per second = 5% per 100 seconds
};

// Food multipliers for visit rates
export const FOOD_MULTIPLIERS = {
  'Kibble': 0.5, // cheap food
  'Wet Food': 1.0, // normal food
  'Treats': 1.7, // premium food
};

// Minimum time between spawn attempts (5 minutes)
export const MIN_SPAWN_INTERVAL_MS = 5 * 60 * 1000;

export function resolveFurnitureBase(furniture: Furniture): 'wall-based' | 'floor-based' {
  const base = furniture.furnitureBase;
  if (base === 'wall-based' || base === 'floor-based') {
    return base;
  }
  return furniture.placementType === 'wall' ? 'wall-based' : 'floor-based';
}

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

// Calculate total attraction for a specific cat based on their preferences
export function calculateCatAttraction(cat: CatType, placedFurniture: Map<string, Furniture>): number {
  let totalAttraction = 0;
  
  placedFurniture.forEach((item) => {
    // Get preference weight for this item (from animalHitRates or itemPreferences)
    const preference = cat.itemPreferences[item.id] || item.animalHitRates[cat.name] || 0;
    if (preference > 0) {
      totalAttraction += item.attractiveness * preference;
    }
  });
  
  return totalAttraction;
}

// Calculate effective visit rate for a cat
export function calculateEffectiveVisitRate(
  cat: CatType, 
  totalAttraction: number, 
  foodType: 'Kibble' | 'Wet Food' | 'Treats' | null
): number {
  if (!foodType) return 0;
  
  const foodMultiplier = FOOD_MULTIPLIERS[foodType];
  
  // Attraction boost with diminishing returns (using log)
  const attractionBoost = Math.log(1 + totalAttraction) / Math.log(10);
  
  return cat.baseVisitRatePerHour * foodMultiplier * (1 + attractionBoost * 0.2);
}

// Calculate visit probability using Poisson-like logic
export function calculateVisitProbability(effectiveRate: number, hoursElapsed: number): number {
  // P = 1 - exp(-r * h)
  return 1 - Math.exp(-effectiveRate * hoursElapsed);
}

// Select an item for a cat using weighted random
export function selectItemForCat(
  cat: CatType, 
  placedFurniture: Map<string, Furniture>,
  occupiedCounts: Map<string, number>
): Furniture | null {
  const candidateItems: { item: Furniture; weight: number }[] = [];
  
  placedFurniture.forEach((item) => {
    const capacity = item.capacity || 1;
    const occupied = occupiedCounts.get(item.id) || 0;
    
    if (occupied < capacity) {
      const preference = cat.itemPreferences[item.id] || item.animalHitRates[cat.name] || 0;
      if (preference > 0) {
        const weight = item.attractiveness * preference;
        candidateItems.push({ item, weight });
      }
    }
  });
  
  if (candidateItems.length === 0) return null;
  
  // Weighted random selection
  const totalWeight = candidateItems.reduce((sum, c) => sum + c.weight, 0);
  if (totalWeight === 0) return null;
  
  let random = Math.random() * totalWeight;
  for (const candidate of candidateItems) {
    random -= candidate.weight;
    if (random <= 0) {
      return candidate.item;
    }
  }
  
  return candidateItems[0].item;
}

// Resolve conflicts when multiple cats want the same item (power-based)
export function resolveItemConflicts(
  candidates: Array<{ cat: CatType; item: Furniture }>
): Array<{ cat: CatType; item: Furniture }> {
  // Group by item
  const itemGroups = new Map<string, Array<{ cat: CatType; item: Furniture }>>();
  
  candidates.forEach(candidate => {
    const itemId = candidate.item.id;
    if (!itemGroups.has(itemId)) {
      itemGroups.set(itemId, []);
    }
    itemGroups.get(itemId)!.push(candidate);
  });
  
  const winners: Array<{ cat: CatType; item: Furniture }> = [];
  
  itemGroups.forEach((group, itemId) => {
    const item = group[0].item;
    const capacity = item.capacity || 1;
    
    // Sort by power (descending)
    group.sort((a, b) => b.cat.power - a.cat.power);
    
    // Take top N where N = capacity
    const selected = group.slice(0, capacity);
    winners.push(...selected);
  });
  
  return winners;
}

// Calculate food consumption when a cat visits
export function calculateFoodConsumption(animalName: string, foodType: string): number {
  const animal = ANIMAL_TYPES.find(a => a.name === animalName);
  if (!animal) return 0;
  
  // If cat prefers this food type, they eat their normal amount
  // Otherwise, they eat less (50% of normal amount)
  const baseAmount = animal.eatingAmount;
  return animal.foodPreference === foodType ? baseAmount : baseAmount * 0.5;
}

// Initialize cat preferences from furniture animalHitRates
export function initializeCatPreferences(placedFurniture: Map<string, Furniture>): void {
  ANIMAL_TYPES.forEach(cat => {
    cat.itemPreferences = {};
    placedFurniture.forEach((item) => {
      const preference = item.animalHitRates[cat.name] || 0;
      if (preference > 0) {
        cat.itemPreferences[item.id] = preference;
      }
    });
  });
}

// Main visit simulation function
export function simulateCatVisits(
  currentTime: number,
  lastUpdateTime: number,
  placedFurniture: Map<string, Furniture>,
  currentAnimals: Animal[],
  foodLevel: number,
  foodType: 'Kibble' | 'Wet Food' | 'Treats' | null
): Animal[] {
  // Step 1: Calculate elapsed time
  const elapsedMs = currentTime - lastUpdateTime;
  const elapsedHours = elapsedMs / (1000 * 60 * 60);
  
  // Step 2: Remove cats that should have left
  const activeAnimals = currentAnimals.filter(animal => {
    return animal.leaveTime > currentTime;
  });
  
  // Step 3: Check if enough time has passed for new spawns
  if (elapsedMs < MIN_SPAWN_INTERVAL_MS) {
    return activeAnimals; // Not enough time passed, just return cleaned up list
  }
  
  // Step 4: No food = no visits
  if (foodLevel <= 0 || !foodType) {
    return activeAnimals;
  }
  
  // Step 5: Initialize preferences if needed
  initializeCatPreferences(placedFurniture);
  
  // Step 6: Calculate occupancy for each item
  const occupiedCounts = new Map<string, number>();
  activeAnimals.forEach(animal => {
    const count = occupiedCounts.get(animal.furnitureId) || 0;
    occupiedCounts.set(animal.furnitureId, count + 1);
  });
  
  // Step 7: For each cat, determine if they visit
  const visitingCats: Array<{ cat: CatType; item: Furniture }> = [];
  
  ANIMAL_TYPES.forEach(cat => {
    // Calculate attraction for this cat
    const totalAttraction = calculateCatAttraction(cat, placedFurniture);
    
    // Check if attraction meets minimum requirement
    if (totalAttraction < cat.minAttraction) {
      return; // Cat won't visit
    }
    
    // Calculate effective visit rate
    const effectiveRate = calculateEffectiveVisitRate(cat, totalAttraction, foodType);
    
    // Calculate visit probability
    const visitProb = calculateVisitProbability(effectiveRate, elapsedHours);
    
    // Roll for visit
    if (Math.random() < visitProb) {
      // Cat decided to visit, now pick an item
      const selectedItem = selectItemForCat(cat, placedFurniture, occupiedCounts);
      if (selectedItem) {
        visitingCats.push({ cat, item: selectedItem });
      }
    }
  });
  
  // Step 8: Resolve conflicts (power-based)
  const winners = resolveItemConflicts(visitingCats);
  
  // Step 9: Create new animals with stay durations
  const newAnimals: Animal[] = winners.map(({ cat, item }) => {
    if (!item.position) return null;
    
    // Random stay duration
    const stayMinutes = cat.minStayMinutes + 
      Math.random() * (cat.maxStayMinutes - cat.minStayMinutes);
    const stayMs = stayMinutes * 60 * 1000;
    
    return {
      id: `animal-${currentTime}-${Math.random()}`,
      name: cat.name,
      color: cat.color,
      position: item.position,
      visitStartTime: currentTime,
      leaveTime: currentTime + stayMs,
      moneyDropRate: cat.moneyDropRate,
      furnitureId: item.id,
      power: cat.power,
    };
  }).filter((animal): animal is Animal => animal !== null);
  
  // Step 10: Consume food for new visitors
  // (This will be handled in the game state hook)
  
  // Return active animals + new animals
  return [...activeAnimals, ...newAnimals];
}

// Legacy function for backward compatibility
export function createAnimalForFurniture(furniture: Furniture): Animal | null {
  const animalType = selectAnimalForFurniture(furniture);
  
  if (!animalType || !furniture.position) return null;
  
  const cat = ANIMAL_TYPES.find(a => a.name === animalType.name);
  if (!cat) return null;
  
  // Use default stay duration
  const stayMinutes = cat.minStayMinutes + 
    Math.random() * (cat.maxStayMinutes - cat.minStayMinutes);
  const stayMs = stayMinutes * 60 * 1000;
  const now = Date.now();
  
  return {
    id: `animal-${now}-${Math.random()}`,
    name: animalType.name,
    color: animalType.color,
    position: furniture.position,
    visitStartTime: now,
    leaveTime: now + stayMs,
    moneyDropRate: animalType.moneyDropRate,
    furnitureId: furniture.id,
    power: cat.power,
  };
}

export function getIsometricPosition(x: number, y: number, z: number) {
  const tileWidth = 60;
  const tileHeight = 30;
  
  const isoX = (x - z) * (tileWidth / 2);
  const isoY = (x + z) * (tileHeight / 2) - y * tileHeight;
  
  return { x: isoX, y: isoY };
}

export function getOccupiedPositions(furniture: Furniture, basePosition: GridPosition): string[] {
  const positions: string[] = [];
  const positionSet = new Set<string>();

  const addPosition = (pos: GridPosition) => {
    const key = getPositionKey(pos);
    if (!positionSet.has(key)) {
      positionSet.add(key);
      positions.push(key);
    }
  };
  
  if (!basePosition || !furniture || !furniture.size) {
    console.error('Invalid parameters for getOccupiedPositions:', { furniture, basePosition });
    return [];
  }
  
  const { width, height, depth = 1 } = furniture.size;
  const furnitureBase = resolveFurnitureBase(furniture);
  
  if (furnitureBase === 'wall-based') {
    if (basePosition.face === 'left') {
      const baseY = basePosition.y;
      const baseZ = basePosition.z;
      for (let dw = 0; dw < width; dw++) {
        const z = baseZ + dw;
        if (z < 0 || z >= GRID_SIZE) continue;
        for (let dh = 0; dh < height; dh++) {
          const y = baseY + dh;
          if (y < 0 || y >= GRID_SIZE) continue;
          for (let dd = 0; dd < depth; dd++) {
            const x = dd;
            if (x < 0 || x >= GRID_SIZE) continue;

            if (dd === 0) {
              const leftWallPos: GridPosition = { x: 0, y, z, face: 'left' };
              addPosition(leftWallPos);
            }

            if (y === 0) {
              const floorPos: GridPosition = { x, y: 0, z, face: 'floor' };
              addPosition(floorPos);
            }

            if (z === 0) {
              const rightWallPos: GridPosition = { x, y, z: 0, face: 'right' };
              addPosition(rightWallPos);
            }
          }
        }
      }
    } else if (basePosition.face === 'right') {
      const baseY = basePosition.y;
      const baseX = basePosition.x;
      for (let dd = 0; dd < depth; dd++) {
        const z = dd;
        if (z < 0 || z >= GRID_SIZE) continue;
        for (let dh = 0; dh < height; dh++) {
          const y = baseY + dh;
          if (y < 0 || y >= GRID_SIZE) continue;
          for (let dw = 0; dw < width; dw++) {
            const x = baseX + dw;
            if (x < 0 || x >= GRID_SIZE) continue;

            if (dd === 0) {
              const rightWallPos: GridPosition = { x, y, z: 0, face: 'right' };
              addPosition(rightWallPos);
            }

            if (y === 0) {
              const floorPos: GridPosition = { x, y: 0, z, face: 'floor' };
              addPosition(floorPos);
            }

            if (x === 0) {
              const leftWallPos: GridPosition = { x: 0, y, z, face: 'left' };
              addPosition(leftWallPos);
            }
          }
        }
      }
    }
  } else {
    if (basePosition.face === 'floor') {
      for (let dx = 0; dx < width; dx++) {
        for (let dz = 0; dz < height; dz++) {
          for (let dy = 0; dy < depth; dy++) {
            const x = basePosition.x + dx;
            const y = basePosition.y + dy;
            const z = basePosition.z + dz;
            if (x < 0 || x >= GRID_SIZE || y < 0 || y >= GRID_SIZE || z < 0 || z >= GRID_SIZE) continue;

            addPosition({
              x,
              y,
              z,
              face: 'floor',
            });

            if (x === 0) {
              addPosition({
                x: 0,
                y,
                z,
                face: 'left',
              });
            }

            if (z === 0) {
              addPosition({
                x,
                y,
                z: 0,
                face: 'right',
              });
            }
          }
        }
      }
    } else {
      for (let dx = 0; dx < width; dx++) {
        for (let dy = 0; dy < height; dy++) {
          const pos: GridPosition = {
            x: basePosition.x + (basePosition.face === 'left' ? 0 : dx),
            y: basePosition.y + dy,
            z: basePosition.z + (basePosition.face === 'left' ? dx : 0),
            face: basePosition.face,
          };
          addPosition(pos);
        }
      }
      
      if (basePosition.y === 0) {
        for (let dw = 0; dw < width; dw++) {
          for (let dh = 0; dh < height; dh++) {
            const floorPos: GridPosition = {
              x: basePosition.face === 'left' ? dh : basePosition.x + dw,
              y: 0,
              z: basePosition.face === 'left' ? basePosition.z + dw : dh,
              face: 'floor',
            };
            addPosition(floorPos);
          }
        }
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
  const { width, height, depth = 1 } = furniture.size;
  const furnitureBase = resolveFurnitureBase(furniture);
  
  if (furnitureBase === 'floor-based') {
    if (furniture.placementType === 'floor' && position.face !== 'floor') {
      return false;
    }
    if (furniture.placementType === 'wall' && position.face === 'floor') {
      return false;
    }
  } else {
    if (position.face === 'floor') {
      return false;
    }
  }
  
  if (furnitureBase === 'wall-based') {
    if (position.face === 'left') {
      if (position.z < 0 || position.z + width > GRID_SIZE ||
          position.y < 0 || position.y + height > GRID_SIZE ||
          depth > GRID_SIZE) {
        return false;
      }
    } else if (position.face === 'right') {
      if (position.x < 0 || position.x + width > GRID_SIZE ||
          position.y < 0 || position.y + height > GRID_SIZE ||
          depth > GRID_SIZE) {
        return false;
      }
    }
  } else if (position.face === 'floor') {
    if (position.x < 0 || position.z < 0 || position.y < 0 ||
        position.x + width > GRID_SIZE || position.z + height > GRID_SIZE || position.y + depth > GRID_SIZE) {
      return false;
    }
  } else {
    if (position.y < 0 || position.y + height > GRID_SIZE) {
      return false;
    }
    if (position.face === 'left') {
      if (position.z < 0 || position.z + width > GRID_SIZE) {
        return false;
      }
      if (position.y !== 0) {
        return false;
      }
      if (height > GRID_SIZE) {
        return false;
      }
    }
    if (position.face === 'right') {
      if (position.x < 0 || position.x + width > GRID_SIZE) {
        return false;
      }
      if (position.y !== 0) {
        return false;
      }
      if (height > GRID_SIZE) {
        return false;
      }
    }
  }
  
  const occupiedPositions = getOccupiedPositions(furniture, position);
  
  const allWithinBounds = occupiedPositions.every(key => {
    const parts = key.split('-');
    if (parts.length !== 4) return false;
    const face = parts[0];
    const x = parseInt(parts[1]);
    const y = parseInt(parts[2]);
    const z = parseInt(parts[3]);
    
    if (face === 'floor') {
      return x >= 0 && x < GRID_SIZE && z >= 0 && z < GRID_SIZE;
    } else if (face === 'left' || face === 'right') {
      return y >= 0 && y < GRID_SIZE && 
             (face === 'left' ? (z >= 0 && z < GRID_SIZE) : (x >= 0 && x < GRID_SIZE));
    }
    return false;
  });
  
  if (!allWithinBounds) {
    return false;
  }
  
  const allFree = occupiedPositions.every(key => !placedFurniture.has(key));
  if (!allFree) {
    return false;
  }
  
  if (furniture.placementType === 'floor' && furniture.wallHeight && furniture.wallHeight > 0) {
    if (position.x === 0) {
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
            return false;
          }
        }
      }
    }
    
    if (position.z === 0) {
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
            return false;
          }
        }
      }
    }
  }
  
  if (furniture.placementType === 'wall') {
    let blocked = false;
    placedFurniture.forEach((placedItem) => {
      if (placedItem.placementType === 'floor' && placedItem.wallHeight && placedItem.wallHeight > 0 && placedItem.position) {
        const floorPos = placedItem.position;
        
        if (position.face === 'left' && floorPos.x === 0) {
          const zInRange = position.z >= floorPos.z && position.z < floorPos.z + placedItem.size.height;
          if (zInRange && position.y < placedItem.wallHeight) {
            blocked = true;
          }
        } else if (position.face === 'right' && floorPos.z === 0) {
          const xInRange = position.x >= floorPos.x && position.x < floorPos.x + placedItem.size.width;
          if (xInRange && position.y < placedItem.wallHeight) {
            blocked = true;
          }
        }
      }
    });
    if (blocked) return false;
  }
  
  return true;
}
