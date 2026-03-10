import { Furniture } from '@/types/game';
import { getMenuImage } from '@/lib/utils';
import { Coins, Sparkles } from 'lucide-react';

interface FurnitureShopProps {
  furniture: Furniture[];
  currency: number;
  selectedFurniture: Furniture | null;
  mode: 'buy' | 'owned';
  placedFurniture: Map<string, Furniture>;
  ownedFurniture?: Furniture[]; // List of owned furniture to check if items are already purchased
  onSelect: (furniture: Furniture) => void;
  onPurchase: (furniture: Furniture) => void;
}

export function FurnitureShop({ furniture, currency, selectedFurniture, mode, placedFurniture, ownedFurniture = [], onSelect, onPurchase }: FurnitureShopProps) {
  const isPlaced = (item: Furniture) => {
    return Array.from(placedFurniture.values()).some(placed => placed.id === item.id);
  };

  const isOwned = (item: Furniture) => {
    // Check if any owned furniture ID starts with this item's base ID
    return ownedFurniture.some(owned => owned.id.startsWith(item.id));
  };

  return (
    <div className="space-y-3">
      <div className="menu-grid">
        {furniture.length === 0 ? (
          <div className="col-span-2 text-center py-8 text-sm menu-text">
            No furniture in inventory
          </div>
        ) : (
          furniture.map((item) => {
            const canAfford = currency >= item.cost;
            const isSelected = selectedFurniture?.id === item.id;
            const placed = mode === 'owned' && isPlaced(item);
            const owned = mode === 'buy' && isOwned(item);
            
            return (
              <button
                key={item.id}
                onClick={() => {
                  if (mode === 'buy' && canAfford && !owned) {
                    onPurchase(item);
                  } else if (mode === 'owned' && !placed) {
                    onSelect(item);
                  }
                }}
                className={`menu-card ${placed || owned ? 'disabled' : 'cursor-pointer'} ${isSelected ? 'selected' : ''}`}
                disabled={(mode === 'buy' && (!canAfford || owned)) || (mode === 'owned' && placed)}
              >
                <div className="item-image-container">
                  <img src={getMenuImage(item)} alt={item.name} className="item-image" />
                </div>
                <h3 className="item-name">{item.name}</h3>
                <div className="flex items-center justify-center gap-1 text-sm">
                  {mode === 'buy' ? (
                    owned ? (
                      <span className="item-status">OWNED</span>
                    ) : (
                      <>
                        <Coins className="w-2 h-2 menu-text-primary" />
                        <span className="item-status">{item.cost}</span>
                      </>
                    )
                  ) : (
                    placed ? (
                      <span className="item-status">PLACED</span>
                    ) : (
                      <>
                        <Sparkles className="w-2 h-2 menu-text-primary" />
                        <span className="item-status">AVAILABLE</span>
                      </>
                    )
                  )}
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
