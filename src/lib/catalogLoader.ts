import { Furniture } from '@/types/game';
import furnitureData from '@/data/furniture.json';
import wallsData from '@/data/walls.json';
import landData from '@/data/land.json';
import backdropData from '@/data/backdrop.json';

export type ItemCategory = 'furniture' | 'walls' | 'land' | 'backdrop';

export function getCatalogByCategory(category: ItemCategory): Furniture[] {
  switch (category) {
    case 'furniture':
      return furnitureData as unknown as Furniture[];
    case 'walls':
      return wallsData as unknown as Furniture[];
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
    ...wallsData,
    ...landData,
    ...backdropData,
  ] as unknown as Furniture[];
}
