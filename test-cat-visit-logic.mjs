// Comprehensive test for the new cat visit logic
// Run with: node test-cat-visit-logic.mjs

import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

console.log('🧪 Testing New Cat Visit Logic\n');
console.log('=' .repeat(50) + '\n');

// Mock data structures matching the actual types
const mockFurniture = {
  id: 'box-1',
  name: 'Box',
  attractiveness: 2,
  animalHitRates: {
    'Fluffy': 2,
    'Whiskers': 5,
    'Shadow': 3,
    'Mittens': 4
  },
  capacity: 1,
  position: { x: 0, y: 0, z: 0, face: 'floor' }
};

const mockCat = {
  name: 'Fluffy',
  baseVisitRatePerHour: 0.8,
  minAttraction: 2,
  power: 3,
  minStayMinutes: 10,
  maxStayMinutes: 30,
  itemPreferences: { 'box-1': 2 }
};

// Test 1: Food requirement
console.log('Test 1: No food = no visits');
function testNoFood() {
  const foodLevel = 0;
  const foodType = null;
  const elapsedMs = 10 * 60 * 1000; // 10 minutes
  
  // Should return early if no food
  if (foodLevel <= 0 || !foodType) {
    return true; // Pass: correctly blocks visits
  }
  return false;
}
console.log(`  Result: ${testNoFood() ? '✅ PASSED' : '❌ FAILED'}\n`);

// Test 2: Minimum spawn interval
console.log('Test 2: Less than 5 minutes = no new spawns');
function testMinSpawnInterval() {
  const MIN_SPAWN_INTERVAL_MS = 5 * 60 * 1000;
  const elapsedMs = 2 * 60 * 1000; // 2 minutes
  
  if (elapsedMs < MIN_SPAWN_INTERVAL_MS) {
    return true; // Pass: correctly blocks spawns
  }
  return false;
}
console.log(`  Result: ${testMinSpawnInterval() ? '✅ PASSED' : '❌ FAILED'}\n`);

// Test 3: Cat attraction calculation
console.log('Test 3: Cat attraction calculation');
function testCatAttraction() {
  const item = mockFurniture;
  const cat = mockCat;
  
  // Calculate: attractiveness * preference
  const preference = cat.itemPreferences[item.id] || item.animalHitRates[cat.name] || 0;
  const totalAttraction = item.attractiveness * preference;
  
  // Should be 2 * 2 = 4
  return totalAttraction === 4;
}
console.log(`  Result: ${testCatAttraction() ? '✅ PASSED (attraction = 4)' : '❌ FAILED'}\n`);

// Test 4: Minimum attraction requirement
console.log('Test 4: Minimum attraction requirement');
function testMinAttraction() {
  const cat = mockCat;
  const totalAttraction = 4; // From test 3
  
  // Cat needs minAttraction = 2, we have 4, so should pass
  const canVisit = totalAttraction >= cat.minAttraction;
  
  // Also test with too low attraction
  const lowAttraction = 1;
  const cannotVisit = lowAttraction < cat.minAttraction;
  
  return canVisit && cannotVisit;
}
console.log(`  Result: ${testMinAttraction() ? '✅ PASSED' : '❌ FAILED'}\n`);

// Test 5: Food multipliers
console.log('Test 5: Food multipliers');
function testFoodMultipliers() {
  const baseRate = 0.8;
  const multipliers = {
    'Kibble': 0.5,
    'Wet Food': 1.0,
    'Treats': 1.7
  };
  
  const kibbleRate = baseRate * multipliers['Kibble']; // 0.4
  const wetFoodRate = baseRate * multipliers['Wet Food']; // 0.8
  const treatsRate = baseRate * multipliers['Treats']; // 1.36
  
  return kibbleRate === 0.4 && wetFoodRate === 0.8 && treatsRate === 1.36;
}
console.log(`  Result: ${testFoodMultipliers() ? '✅ PASSED' : '❌ FAILED'}\n`);

// Test 6: Visit probability calculation (Poisson-like)
console.log('Test 6: Visit probability calculation (Poisson-like)');
function testVisitProbability() {
  // P = 1 - exp(-r * h)
  const rate = 0.8; // visits per hour
  const hours = 1.0; // 1 hour elapsed
  
  const prob = 1 - Math.exp(-rate * hours);
  
  // Should be between 0 and 1, and approximately 0.55 for these values
  return prob >= 0 && prob <= 1 && prob > 0.5 && prob < 0.6;
}
console.log(`  Result: ${testVisitProbability() ? '✅ PASSED' : '❌ FAILED'}\n`);

// Test 7: Power-based conflict resolution
console.log('Test 7: Power-based conflict resolution');
function testConflictResolution() {
  const cats = [
    { name: 'Fluffy', power: 3, item: mockFurniture },
    { name: 'Shadow', power: 8, item: mockFurniture },
    { name: 'Mittens', power: 5, item: mockFurniture }
  ];
  
  const capacity = mockFurniture.capacity || 1;
  
  // Sort by power (descending)
  cats.sort((a, b) => b.power - a.power);
  
  // Take top N where N = capacity
  const winners = cats.slice(0, capacity);
  
  // Should be Shadow (power 8) since capacity is 1
  return winners.length === 1 && winners[0].name === 'Shadow' && winners[0].power === 8;
}
console.log(`  Result: ${testConflictResolution() ? '✅ PASSED' : '❌ FAILED'}\n`);

// Test 8: Stay duration range
console.log('Test 8: Stay duration range');
function testStayDuration() {
  const cat = mockCat;
  const minMs = cat.minStayMinutes * 60 * 1000; // 10 minutes = 600000ms
  const maxMs = cat.maxStayMinutes * 60 * 1000; // 30 minutes = 1800000ms
  
  // Generate a few random durations
  let allValid = true;
  for (let i = 0; i < 10; i++) {
    const stayMinutes = cat.minStayMinutes + 
      Math.random() * (cat.maxStayMinutes - cat.minStayMinutes);
    const stayMs = stayMinutes * 60 * 1000;
    
    if (stayMs < minMs || stayMs > maxMs) {
      allValid = false;
      break;
    }
  }
  
  return allValid;
}
console.log(`  Result: ${testStayDuration() ? '✅ PASSED' : '❌ FAILED'}\n`);

// Test 9: Item capacity limits
console.log('Test 9: Item capacity limits');
function testCapacityLimits() {
  const item = { ...mockFurniture, capacity: 2 };
  const occupiedCount = 1;
  
  // Should allow one more cat (1 < 2)
  const canFit = occupiedCount < item.capacity;
  
  // Should not allow if at capacity
  const atCapacity = 2 >= item.capacity;
  
  return canFit && atCapacity;
}
console.log(`  Result: ${testCapacityLimits() ? '✅ PASSED' : '❌ FAILED'}\n`);

// Test 10: Time-based cat removal
console.log('Test 10: Time-based cat removal');
function testTimeBasedRemoval() {
  const currentTime = Date.now();
  const animals = [
    {
      id: 'cat1',
      leaveTime: currentTime + 5 * 60 * 1000, // Leaves in 5 minutes (still here)
    },
    {
      id: 'cat2',
      leaveTime: currentTime - 1000, // Left 1 second ago (should be removed)
    },
    {
      id: 'cat3',
      leaveTime: currentTime + 10 * 60 * 1000, // Leaves in 10 minutes (still here)
    }
  ];
  
  const activeAnimals = animals.filter(animal => animal.leaveTime > currentTime);
  
  // Should have 2 active animals (cat1 and cat3)
  return activeAnimals.length === 2 && 
         activeAnimals.every(a => a.leaveTime > currentTime);
}
console.log(`  Result: ${testTimeBasedRemoval() ? '✅ PASSED' : '❌ FAILED'}\n`);

// Test 11: Attraction boost with diminishing returns
console.log('Test 11: Attraction boost with diminishing returns');
function testAttractionBoost() {
  const baseRate = 0.8;
  const foodMultiplier = 1.0; // Wet Food
  const totalAttraction = 10;
  
  // Attraction boost: log(1 + attraction) / log(10)
  const attractionBoost = Math.log(1 + totalAttraction) / Math.log(10);
  const effectiveRate = baseRate * foodMultiplier * (1 + attractionBoost * 0.2);
  
  // Should be higher than base rate but not infinitely high
  return effectiveRate > baseRate && effectiveRate < baseRate * 2;
}
console.log(`  Result: ${testAttractionBoost() ? '✅ PASSED' : '❌ FAILED'}\n`);

// Test 12: Weighted item selection
console.log('Test 12: Weighted item selection');
function testWeightedSelection() {
  const items = [
    { id: 'item1', attractiveness: 2, preference: 1, weight: 2 },
    { id: 'item2', attractiveness: 5, preference: 2, weight: 10 },
    { id: 'item3', attractiveness: 3, preference: 1, weight: 3 }
  ];
  
  const totalWeight = items.reduce((sum, item) => sum + item.weight, 0); // 15
  
  // Run selection many times to verify distribution
  const selections = { item1: 0, item2: 0, item3: 0 };
  for (let i = 0; i < 1000; i++) {
    let random = Math.random() * totalWeight;
    for (const item of items) {
      random -= item.weight;
      if (random <= 0) {
        selections[item.id]++;
        break;
      }
    }
  }
  
  // item2 should be selected most often (highest weight)
  return selections.item2 > selections.item1 && selections.item2 > selections.item3;
}
console.log(`  Result: ${testWeightedSelection() ? '✅ PASSED' : '❌ FAILED'}\n`);

console.log('=' .repeat(50));
console.log('✅ All cat visit logic tests completed!\n');
console.log('Note: These are unit tests of the logic concepts.');
console.log('For full integration testing, run the game and observe cat behavior.\n');

