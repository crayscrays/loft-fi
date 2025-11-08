import { useState, useEffect, useCallback } from 'react';
import { GameState, Furniture, Animal, GridPosition } from '@/types/game';
import { 
  FURNITURE_CATALOG, 
  getPositionKey, 
  getAvailableFurniture, 
  calculateAttractiveness, 
  shouldSpawnAnimal, 
  createAnimalForFurniture,
  canPlaceFurniture,
  getOccupiedPositions 
} from '@/lib/gameLogic';
import { toast } from 'sonner';

const STORAGE_KEY = 'neko-game-state';
const VISIT_CHECK_INTERVAL = 5000; // Check for new visitors every 5 seconds
const ANIMAL_VISIT_DURATION = 15000; // Animals stay for 15 seconds
const MONEY_DROP_INTERVAL = 3000; // Animals drop money every 3 seconds

export function useGameState() {
  const [gameState, setGameState] = useState<GameState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        
        // Merge old furniture data with catalog to ensure all properties exist
        const placedFurnitureEntries = Object.entries(parsed.placedFurniture || {}).map(([key, furniture]: [string, any]) => {
          const catalogItem = FURNITURE_CATALOG.find(f => furniture.id?.startsWith(f.id));
          return [key, { ...catalogItem, ...furniture }] as [string, Furniture];
        });
        
        return {
          ...parsed,
          placedFurniture: new Map(placedFurnitureEntries),
          animals: [],
          lastVisitCheck: Date.now(),
        };
      } catch {
        // Invalid save data
      }
    }
    return {
      currency: 100,
      furniture: [],
      placedFurniture: new Map(),
      animals: [],
      lastVisitCheck: Date.now(),
    };
  });

  const [selectedFurniture, setSelectedFurniture] = useState<Furniture | null>(null);

  // Save game state
  useEffect(() => {
    const toSave = {
      ...gameState,
      placedFurniture: Object.fromEntries(gameState.placedFurniture),
      animals: [], // Don't persist animals
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
  }, [gameState]);

  // Animal visit logic
  useEffect(() => {
    const interval = setInterval(() => {
      setGameState(prev => {
        const now = Date.now();
        
        // Remove animals that have overstayed
        const activeAnimals = prev.animals.filter(animal => {
          if (now - animal.visitStartTime > ANIMAL_VISIT_DURATION) {
            toast.success(`${animal.name} left! 👋`);
            return false;
          }
          return true;
        });

        // Try to spawn new animal on furniture
        if (now - prev.lastVisitCheck > VISIT_CHECK_INTERVAL) {
          const attractiveness = calculateAttractiveness(prev.placedFurniture);
          const occupiedFurnitureIds = new Set(activeAnimals.map(a => a.furnitureId));
          const availableFurniture = getAvailableFurniture(prev.placedFurniture, occupiedFurnitureIds);
          
          if (availableFurniture.length > 0 && shouldSpawnAnimal(attractiveness)) {
            const randomFurniture = availableFurniture[Math.floor(Math.random() * availableFurniture.length)];
            const newAnimal = createAnimalForFurniture(randomFurniture);
            
            if (newAnimal) {
              activeAnimals.push(newAnimal);
              toast.success(`${newAnimal.name} is visiting ${randomFurniture.name}! 🐱`);
            }
          }
          
          return {
            ...prev,
            animals: activeAnimals,
            lastVisitCheck: now,
          };
        }

        return { ...prev, animals: activeAnimals };
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Money drop logic
  useEffect(() => {
    const interval = setInterval(() => {
      setGameState(prev => {
        let earnedMoney = 0;
        prev.animals.forEach(animal => {
          earnedMoney += animal.moneyDropRate;
        });
        
        if (earnedMoney > 0) {
          toast.success(`+${earnedMoney} coins! 💰`, { duration: 1000 });
          return {
            ...prev,
            currency: prev.currency + earnedMoney,
          };
        }
        
        return prev;
      });
    }, MONEY_DROP_INTERVAL);

    return () => clearInterval(interval);
  }, []);

  const purchaseFurniture = useCallback((furniture: Furniture, onSuccess?: (newFurniture: Furniture) => void) => {
    setGameState(prev => {
      if (prev.currency < furniture.cost) {
        toast.error('Not enough coins!');
        return prev;
      }
      
      const newFurniture = { ...furniture, id: `${furniture.id}-${Date.now()}` };
      toast.success(`Purchased ${furniture.name}!`);
      
      // Call success callback with the new furniture
      if (onSuccess) {
        setTimeout(() => onSuccess(newFurniture), 0);
      }
      
      return {
        ...prev,
        currency: prev.currency - furniture.cost,
        furniture: [...prev.furniture, newFurniture],
      };
    });
  }, []);

  const placeFurniture = useCallback((position: GridPosition) => {
    if (!selectedFurniture) return;
    
    setGameState(prev => {
      // Check if furniture can be placed
      if (!canPlaceFurniture(selectedFurniture, position, prev.placedFurniture)) {
        toast.error('Cannot place furniture here!');
        return prev;
      }

      const furnitureIndex = prev.furniture.findIndex(f => f.id === selectedFurniture.id);
      if (furnitureIndex === -1) {
        toast.error('Furniture not found in inventory!');
        return prev;
      }

      const newFurniture = [...prev.furniture];
      newFurniture.splice(furnitureIndex, 1);
      
      const newPlacedFurniture = new Map(prev.placedFurniture);
      const occupiedPositions = getOccupiedPositions(selectedFurniture, position);
      
      // Place furniture on all occupied tiles
      occupiedPositions.forEach(key => {
        newPlacedFurniture.set(key, { ...selectedFurniture, position });
      });
      
      toast.success('Furniture placed!');
      setSelectedFurniture(null);
      
      return {
        ...prev,
        furniture: newFurniture,
        placedFurniture: newPlacedFurniture,
      };
    });
  }, [selectedFurniture]);

  const removeFurniture = useCallback((position: GridPosition) => {
    setGameState(prev => {
      const posKey = getPositionKey(position);
      const furniture = prev.placedFurniture.get(posKey);
      
      if (!furniture) return prev;

      // Check if animal is visiting this furniture
      const animalVisiting = prev.animals.find(a => a.furnitureId === furniture.id);
      if (animalVisiting) {
        toast.error('Wait for the visitor to leave first!');
        return prev;
      }

      const newPlacedFurniture = new Map(prev.placedFurniture);
      const occupiedPositions = getOccupiedPositions(furniture, furniture.position!);
      
      // Remove furniture from all occupied tiles
      occupiedPositions.forEach(key => {
        newPlacedFurniture.delete(key);
      });
      
      // Return furniture to inventory (without position)
      const { position: _, ...furnitureWithoutPosition } = furniture;
      
      toast.success('Furniture removed!');
      
      return {
        ...prev,
        furniture: [...prev.furniture, furnitureWithoutPosition as Furniture],
        placedFurniture: newPlacedFurniture,
      };
    });
  }, []);

  return {
    gameState,
    selectedFurniture,
    setSelectedFurniture,
    purchaseFurniture,
    placeFurniture,
    removeFurniture,
    availableFurniture: FURNITURE_CATALOG,
  };
}
