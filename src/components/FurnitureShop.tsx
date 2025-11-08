import { Furniture } from '@/types/game';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Coins } from 'lucide-react';

interface FurnitureShopProps {
  furniture: Furniture[];
  currency: number;
  selectedFurniture: Furniture | null;
  mode: 'buy' | 'owned';
  placedFurniture: Map<string, Furniture>;
  onSelect: (furniture: Furniture) => void;
  onPurchase: (furniture: Furniture) => void;
}

export function FurnitureShop({ furniture, currency, selectedFurniture, mode, placedFurniture, onSelect, onPurchase }: FurnitureShopProps) {
  const isPlaced = (item: Furniture) => {
    return Array.from(placedFurniture.values()).some(placed => placed.id === item.id);
  };

  return (
    <div className="grid grid-cols-2 gap-2.5">
      {furniture.length === 0 ? (
        <div className="col-span-2 text-center py-8 text-sm text-muted-foreground">
          No furniture in inventory
        </div>
      ) : (
        furniture.map((item) => {
          const canAfford = currency >= item.cost;
          const isSelected = selectedFurniture?.id === item.id;
          const placed = mode === 'owned' && isPlaced(item);
          
          return (
            <Card 
              key={item.id}
              className={`p-3 ${placed ? 'opacity-50' : ''} ${isSelected ? 'ring-2 ring-primary' : ''}`}
            >
              <div 
                className="w-full aspect-square rounded-lg mb-2 flex items-center justify-center"
                style={{ backgroundColor: item.color }}
              >
                <img src={item.image} alt={item.name} className="w-16 h-16 object-contain" />
              </div>
              <h3 className="text-sm mb-1 font-bungee">{item.name}</h3>
              <p className="text-xs text-muted-foreground mb-2">{item.description}</p>
              <div className="text-[10px] text-muted-foreground mb-2">
                Size: {item.size.width}×{item.size.height}
              </div>
              {mode === 'buy' ? (
                <Button
                  onClick={() => canAfford && onPurchase(item)}
                  disabled={!canAfford}
                  className="w-full"
                  size="sm"
                >
                  <Coins className="w-3 h-3 mr-1" />
                  {item.cost}
                </Button>
              ) : (
                <Button
                  onClick={() => !placed && onSelect(item)}
                  disabled={placed}
                  className="w-full"
                  size="sm"
                >
                  {placed ? 'Placed' : 'Place Item'}
                </Button>
              )}
            </Card>
          );
        })
      )}
    </div>
  );
}
