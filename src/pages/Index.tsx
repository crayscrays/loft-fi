import { IsometricRoom } from '@/components/IsometricRoom';
import { FurnitureShop } from '@/components/FurnitureShop';
import { CurrencyDisplay } from '@/components/CurrencyDisplay';
import { useGameState } from '@/hooks/useGameState';
import { Button } from '@/components/ui/button';
import { Home } from 'lucide-react';

const Index = () => {
  const {
    gameState,
    selectedFurniture,
    setSelectedFurniture,
    purchaseFurniture,
    placeFurniture,
    availableFurniture,
  } = useGameState();

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-lg border-b border-border p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Home className="w-6 h-6 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">Cozy Room</h1>
          </div>
          <CurrencyDisplay amount={gameState.currency} />
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {/* Instructions */}
        <div className="text-center space-y-2">
          <p className="text-muted-foreground">
            {selectedFurniture 
              ? '👆 Tap a tile to place your furniture' 
              : '🛍️ Buy furniture to attract adorable visitors!'}
          </p>
          {selectedFurniture && (
            <Button 
              variant="outline" 
              onClick={() => setSelectedFurniture(null)}
              size="sm"
            >
              Cancel placement
            </Button>
          )}
        </div>

        {/* Isometric Room */}
        <IsometricRoom
          placedFurniture={gameState.placedFurniture}
          animals={gameState.animals}
          selectedFurniture={selectedFurniture}
          onTileClick={placeFurniture}
        />

        {/* Player Inventory */}
        {gameState.furniture.length > 0 && (
          <div className="max-w-2xl mx-auto">
            <h2 className="text-xl font-bold mb-3 text-foreground px-4">Your Inventory</h2>
            <div className="flex flex-wrap gap-2 px-4">
              {gameState.furniture.map((item) => (
                <Button
                  key={item.id}
                  variant={selectedFurniture?.id === item.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedFurniture(item)}
                  className="gap-2"
                >
                  <div 
                    className="w-4 h-4 rounded"
                    style={{ backgroundColor: item.color }}
                  />
                  {item.name}
                </Button>
              ))}
            </div>
          </div>
        )}

        {/* Furniture Shop */}
        <FurnitureShop
          furniture={availableFurniture}
          currency={gameState.currency}
          selectedFurniture={selectedFurniture}
          onSelect={setSelectedFurniture}
          onPurchase={purchaseFurniture}
        />
      </main>
    </div>
  );
};

export default Index;
