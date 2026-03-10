import { useCallback, useEffect, useMemo, useState } from 'react';
import { GameState, Furniture, Animal, GridPosition } from '@/types/game';
import { useAuth } from '@/contexts/AuthContext';
import { getDefaultRoom, getDefaultGround, getDefaultBackdrop } from '@/lib/catalogLoader';
import { getAssetImage } from '@/lib/utils';
import {
  FURNITURE_CATALOG,
  getPositionKey,
  getAvailableFurniture,
  calculateAttractiveness,
  shouldSpawnAnimal,
  createAnimalForFurniture,
  canPlaceFurniture,
  getOccupiedPositions,
  FOOD_DECAY_RATES,
  calculateFoodConsumption,
  simulateCatVisits,
  MIN_SPAWN_INTERVAL_MS,
  ANIMAL_TYPES,
} from '@/lib/gameLogic';

const MONEY_DROP_INTERVAL = 3000; // Animals drop money every 3 seconds
const API_BASE_URL = import.meta.env.VITE_LOCAL_API_BASE ?? 'http://localhost:4000/api';

const getDefaultGameState = (
  defaultRoomImage?: string,
  defaultGroundImage?: string,
  defaultBackdropColor?: string
): GameState => ({
  currency: 100,
  furniture: [],
  placedFurniture: new Map(),
  animals: [],
  lastVisitCheck: Date.now(),
  activeBackdropColor: defaultBackdropColor || '#FFCECE',
  activeWallImage: defaultRoomImage || '',
  activeGroundImage: defaultGroundImage || '',
  currentFoodLevel: 0,
  currentFoodType: null,
  lastFoodUpdate: Date.now(),
});

interface SerializedGameState {
  currency: number;
  furniture: Furniture[];
  placedFurniture: [string, Furniture][];
  animals: Animal[];
  lastVisitCheck: number;
  activeBackdropColor: string;
  activeWallImage: string;
  activeGroundImage: string;
  currentFoodLevel: number;
  currentFoodType: 'Kibble' | 'Wet Food' | 'Treats' | null;
  lastFoodUpdate: number;
  version: number;
}

const serializeGameState = (state: GameState): SerializedGameState => ({
  currency: state.currency,
  furniture: state.furniture,
  placedFurniture: Array.from(state.placedFurniture.entries()),
  animals: state.animals,
  lastVisitCheck: state.lastVisitCheck,
  activeBackdropColor: state.activeBackdropColor,
  activeWallImage: state.activeWallImage,
  activeGroundImage: state.activeGroundImage,
  currentFoodLevel: state.currentFoodLevel,
  currentFoodType: state.currentFoodType,
  lastFoodUpdate: state.lastFoodUpdate,
  version: 1,
});

const hydrateFurniture = (furniture: Furniture): Furniture => {
  const base = FURNITURE_CATALOG.find(item => furniture.id?.startsWith(item.id));
  if (!base) {
    return furniture;
  }

  return {
    ...base,
    ...furniture,
    assetImage: base.assetImage ?? furniture.assetImage,
    menuImage: base.menuImage ?? furniture.menuImage,
  };
};

const deserializeGameState = (
  data: Partial<SerializedGameState> | null,
  defaultState: GameState
): GameState => {
  if (!data) {
    return defaultState;
  }

  const furnitureList = (data.furniture ?? []).map(hydrateFurniture);

  const placedEntries = (data.placedFurniture ?? []).map(([key, furniture]) => {
    return [key, hydrateFurniture(furniture)] as [string, Furniture];
  });

  // Migrate old animals to new format (backward compatibility)
  const migratedAnimals = (data.animals ?? []).map(animal => {
    // If animal doesn't have leaveTime, calculate it from visitStartTime + default duration
    if (!animal.leaveTime) {
      const cat = ANIMAL_TYPES.find(a => a.name === animal.name);
      if (cat) {
        const stayMinutes = cat.minStayMinutes + 
          Math.random() * (cat.maxStayMinutes - cat.minStayMinutes);
        animal.leaveTime = animal.visitStartTime + (stayMinutes * 60 * 1000);
      } else {
        // Fallback: 15 minutes
        animal.leaveTime = animal.visitStartTime + (15 * 60 * 1000);
      }
    }
    // If animal doesn't have power, set default based on cat type
    if (animal.power === undefined) {
      const cat = ANIMAL_TYPES.find(a => a.name === animal.name);
      animal.power = cat?.power ?? 3;
    }
    return animal;
  });

  return {
    currency: data.currency ?? defaultState.currency,
    furniture: furnitureList,
    placedFurniture: new Map(placedEntries),
    animals: migratedAnimals,
    lastVisitCheck: data.lastVisitCheck ?? Date.now(),
    activeBackdropColor: data.activeBackdropColor ?? defaultState.activeBackdropColor,
    activeWallImage: data.activeWallImage ?? defaultState.activeWallImage,
    activeGroundImage: data.activeGroundImage ?? defaultState.activeGroundImage,
    currentFoodLevel: data.currentFoodLevel ?? defaultState.currentFoodLevel,
    currentFoodType: data.currentFoodType ?? defaultState.currentFoodType,
    lastFoodUpdate: data.lastFoodUpdate ?? defaultState.lastFoodUpdate,
  };
};

export function useGameState() {
  const { user } = useAuth();
  const defaultRoom = getDefaultRoom();
  const defaultGround = getDefaultGround();
  const defaultBackdrop = getDefaultBackdrop();
  const defaultRoomAsset = defaultRoom ? getAssetImage(defaultRoom) : undefined;
  const defaultGroundAsset = defaultGround ? getAssetImage(defaultGround) : undefined;
  const defaultBackdropColor = defaultBackdrop?.color;

  const defaultState = useMemo(
    () => getDefaultGameState(defaultRoomAsset, defaultGroundAsset, defaultBackdropColor),
    [defaultRoomAsset, defaultGroundAsset, defaultBackdropColor]
  );

  const [gameState, setGameState] = useState<GameState>(defaultState);
  const [selectedFurniture, setSelectedFurniture] = useState<Furniture | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastSavedHash, setLastSavedHash] = useState<string>('');

  const userId = user?.uid ?? null;

  useEffect(() => {
    if (!userId) {
      setGameState(defaultState);
      setSelectedFurniture(null);
      setLoading(false);
      return;
    }

    const loadState = async () => {
      setLoading(true);
      try {
        const response = await fetch(`${API_BASE_URL}/game-state/${encodeURIComponent(userId)}`);
        if (!response.ok) {
          console.warn('Failed to fetch game state, using defaults');
          setGameState(defaultState);
          setSelectedFurniture(null);
          setLastSavedHash('');
          return;
        }

        const payload = await response.json();
        const hydrated = deserializeGameState(payload.state ?? null, defaultState);
        setGameState(hydrated);
        setSelectedFurniture(null);

        const hash = JSON.stringify(serializeGameState(hydrated));
        setLastSavedHash(hash);
      } catch (error) {
        console.error('Error loading game state:', error);
        setGameState(defaultState);
        setSelectedFurniture(null);
        setLastSavedHash('');
      } finally {
        setLoading(false);
      }
    };

    loadState();
  }, [userId, defaultState]);

  useEffect(() => {
    if (!userId || loading) return;

    const serialized = serializeGameState(gameState);
    const hash = JSON.stringify(serialized);
    if (hash === lastSavedHash) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/game-state/${encodeURIComponent(userId)}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(serialized),
          signal: controller.signal,
        });

        if (!response.ok) {
          console.error('Failed to persist game state:', response.statusText);
          return;
        }

        setLastSavedHash(hash);
      } catch (error) {
        if ((error as any)?.name === 'AbortError') return;
        console.error('Error saving game state:', error);
      }
    }, 400);

    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [gameState, userId, loading, lastSavedHash]);

  useEffect(() => {
    if (!userId) return;

    const interval = setInterval(() => {
      setGameState(prev => {
        const now = Date.now();
        
        // Use new visit simulation system
        const newAnimals = simulateCatVisits(
          now,
          prev.lastVisitCheck,
          prev.placedFurniture,
          prev.animals,
          prev.currentFoodLevel,
          prev.currentFoodType
        );
        
        // Calculate food consumption for newly arrived cats
        const previousAnimalIds = new Set(prev.animals.map(a => a.id));
        const newlyArrived = newAnimals.filter(a => !previousAnimalIds.has(a.id));
        
        let newFoodLevel = prev.currentFoodLevel;
        let newFoodType = prev.currentFoodType;
        
        if (newlyArrived.length > 0 && prev.currentFoodType) {
          newlyArrived.forEach(animal => {
            const foodConsumed = calculateFoodConsumption(animal.name, prev.currentFoodType!);
            newFoodLevel = Math.max(0, newFoodLevel - foodConsumed);
          });
          
          if (newFoodLevel <= 0) {
            newFoodType = null;
          }
        }
        
        return {
          ...prev,
          animals: newAnimals,
          lastVisitCheck: now,
          currentFoodLevel: newFoodLevel,
          currentFoodType: newFoodType,
        };
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [userId]);

  useEffect(() => {
    if (!userId) return;

    const interval = setInterval(() => {
      setGameState(prev => {
        const earnedMoney = prev.animals.reduce((sum, animal) => sum + animal.moneyDropRate, 0);
        if (earnedMoney > 0) {
          return {
            ...prev,
            currency: prev.currency + earnedMoney,
          };
        }
        return prev;
      });
    }, MONEY_DROP_INTERVAL);

    return () => clearInterval(interval);
  }, [userId]);

  // Food decay mechanism
  useEffect(() => {
    if (!userId) return;

    const interval = setInterval(() => {
      setGameState(prev => {
        if (prev.currentFoodLevel <= 0 || !prev.currentFoodType) {
          return prev;
        }

        const now = Date.now();
        const timeSinceLastUpdate = (now - prev.lastFoodUpdate) / 1000; // seconds
        const decayRate = FOOD_DECAY_RATES[prev.currentFoodType];
        const decayAmount = decayRate * timeSinceLastUpdate;
        const newFoodLevel = Math.max(0, prev.currentFoodLevel - decayAmount);

        return {
          ...prev,
          currentFoodLevel: newFoodLevel,
          currentFoodType: newFoodLevel > 0 ? prev.currentFoodType : null,
          lastFoodUpdate: now,
        };
      });
    }, 1000); // Update every second

    return () => clearInterval(interval);
  }, [userId]);

  const purchaseFurniture = useCallback((furniture: Furniture, onSuccess?: (newFurniture: Furniture) => void) => {
    setGameState(prev => {
      if (prev.currency < furniture.cost) {
        return prev;
      }

      const newFurniture = { ...furniture, id: `${furniture.id}-${Date.now()}` };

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

  const placeFurniture = useCallback((position: GridPosition | null) => {
    if (!selectedFurniture || !position) {
      console.warn('Cannot place furniture: missing selectedFurniture or position');
      return;
    }

    setGameState(prev => {
      if (!canPlaceFurniture(selectedFurniture, position, prev.placedFurniture)) {
        return prev;
      }

      const occupiedPositions = getOccupiedPositions(selectedFurniture, position);
      const furnitureWithPosition = {
        ...selectedFurniture,
        position,
      };

      const newPlacedFurniture = new Map(prev.placedFurniture);
      occupiedPositions.forEach(key => {
        newPlacedFurniture.set(key, furnitureWithPosition);
      });

      setSelectedFurniture(null);

      return {
        ...prev,
        placedFurniture: newPlacedFurniture,
      };
    });
  }, [selectedFurniture]);

  const removeFurniture = useCallback((position: GridPosition) => {
    setGameState(prev => {
      const positionKey = getPositionKey(position);
      const furnitureToRemove = prev.placedFurniture.get(positionKey);

      if (!furnitureToRemove) {
        return prev;
      }

      const newPlacedFurniture = new Map(prev.placedFurniture);
      newPlacedFurniture.forEach((furniture, key) => {
        if (furniture.id === furnitureToRemove.id) {
          newPlacedFurniture.delete(key);
        }
      });

      return {
        ...prev,
        placedFurniture: newPlacedFurniture,
      };
    });
  }, []);

  const forceSave = useCallback(async () => {
    if (!userId) return;

    try {
      const serialized = serializeGameState(gameState);
      const response = await fetch(`${API_BASE_URL}/game-state/${encodeURIComponent(userId)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(serialized),
      });

      if (!response.ok) {
        console.error('Force save failed:', response.statusText);
        return;
      }

      setLastSavedHash(JSON.stringify(serialized));
      console.log('Game state force-saved to local server');
    } catch (error) {
      console.error('Error force saving game state:', error);
    }
  }, [gameState, userId]);

  const setActiveBackdropColor = useCallback((color: string) => {
    setGameState(prev => ({ ...prev, activeBackdropColor: color }));
  }, []);

  const setActiveWallImage = useCallback((image: string) => {
    setGameState(prev => ({ ...prev, activeWallImage: image }));
  }, []);

  const setActiveGroundImage = useCallback((image: string) => {
    setGameState(prev => ({ ...prev, activeGroundImage: image }));
  }, []);

  const purchaseFood = useCallback((foodType: 'Kibble' | 'Wet Food' | 'Treats', cost: number) => {
    setGameState(prev => {
      if (prev.currency < cost) {
        return prev;
      }

      return {
        ...prev,
        currency: prev.currency - cost,
        currentFoodLevel: 100,
        currentFoodType: foodType,
        lastFoodUpdate: Date.now(),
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
    loading,
    forceSave,
    setActiveBackdropColor,
    setActiveWallImage,
    setActiveGroundImage,
    purchaseFood,
  };
}
