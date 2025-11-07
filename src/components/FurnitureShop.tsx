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
    <div className="grid grid-cols-3 gap-2.5">
      {furniture.map((item) => {
        const canAfford = currency >= item.cost;
        const isSelected = selectedFurniture?.id === item.id;
        
        return (
          <button
            key={item.id}
            onClick={() => canAfford && onPurchase(item)}
            disabled={!canAfford}
            className={`bg-[#f7f7fb] rounded-[10px] p-3 text-center shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)] ${
              canAfford ? 'hover:bg-[#f1f1f9] cursor-pointer' : 'opacity-50 cursor-not-allowed'
            } ${isSelected ? 'ring-2 ring-primary' : ''}`}
          >
            <div 
              className="w-full aspect-square rounded-lg mb-1.5 flex items-center justify-center"
              style={{ backgroundColor: item.color }}
            >
              <div className="text-2xl">🪑</div>
            </div>
            <h3 className="text-xs mb-1 font-bungee">{item.name}</h3>
            <div className="text-[10px] text-muted-foreground mb-1">
              {item.size.width}×{item.size.height}
            </div>
            <div className="flex items-center justify-center gap-1 text-xs">
              <Coins className="w-3 h-3 text-[#6656f6]" />
              <span className="font-bold">{item.cost}</span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
