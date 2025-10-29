import { Furniture } from '@/types/game';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Coins } from 'lucide-react';

interface FurnitureShopProps {
  furniture: Furniture[];
  currency: number;
  selectedFurniture: Furniture | null;
  onSelect: (furniture: Furniture) => void;
  onPurchase: (furniture: Furniture) => void;
}

export function FurnitureShop({ furniture, currency, selectedFurniture, onSelect, onPurchase }: FurnitureShopProps) {
  return (
    <div className="w-full max-w-2xl mx-auto px-4">
      <h2 className="text-2xl font-bold mb-4 text-foreground">Furniture Shop</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
        {furniture.map((item) => {
          const canAfford = currency >= item.cost;
          const isSelected = selectedFurniture?.id === item.id;
          
          return (
            <Card 
              key={item.id} 
              className={`p-3 transition-all cursor-pointer ${
                isSelected ? 'ring-2 ring-primary scale-105' : ''
              } ${!canAfford ? 'opacity-50' : 'hover:scale-105'}`}
              onClick={() => canAfford && onSelect(item)}
            >
              <div 
                className="w-full aspect-square rounded-lg mb-2 flex items-center justify-center"
                style={{ backgroundColor: item.color }}
              >
                <div className="text-2xl">🪑</div>
              </div>
              <h3 className="font-semibold text-sm mb-1 text-center">{item.name}</h3>
              <div className="text-xs text-muted-foreground text-center mb-1">
                Size: {item.size.width}×{item.size.height}
              </div>
              <div className="flex items-center justify-center gap-1 text-xs mb-2">
                <Coins className="w-3 h-3 text-currency-gold" />
                <span className="font-bold">{item.cost}</span>
              </div>
              <Button
                size="sm"
                className="w-full text-xs"
                disabled={!canAfford}
                onClick={(e) => {
                  e.stopPropagation();
                  canAfford && onPurchase(item);
                }}
              >
                Buy
              </Button>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
