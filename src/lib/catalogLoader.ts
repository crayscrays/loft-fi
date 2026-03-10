import { Furniture } from '@/types/game';
import furnitureData from '@/data/furniture.json';
import roomsData from '@/data/rooms.json';
import landData from '@/data/land.json';
import backdropData from '@/data/backdrop.json';

export type ItemCategory = 'furniture' | 'rooms' | 'land' | 'backdrop';

export function getCatalogByCategory(category: ItemCategory): Furniture[] {
  switch (category) {
    case 'furniture':
      return furnitureData as unknown as Furniture[];
    case 'rooms':
      return roomsData as unknown as Furniture[];
    case 'land':
      return landData as unknown as Furniture[];
    case 'backdrop':
      return backdropData as unknown as Furniture[];
    default:
      return [];
  }
}

export function getAllCatalogItems(): Furniture[] {
  return [
    ...furnitureData,
    ...roomsData,
    ...landData,
    ...backdropData,
  ] as unknown as Furniture[];
}

export function getDefaultRoom(): Furniture | null {
  const defaultRoom = roomsData.find(item => item.id === 'default-room');
  return defaultRoom as unknown as Furniture | null;
}

export function getDefaultGround(): Furniture | null {
  const defaultGround = landData.find(item => item.id === 'default-ground');
  return defaultGround as unknown as Furniture | null;
}

export function getDefaultBackdrop(): Furniture | null {
  const defaultBackdrop = backdropData.find(item => item.id === 'default-backdrop');
  return defaultBackdrop as unknown as Furniture | null;
}
