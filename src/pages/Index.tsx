import { useState } from 'react';
import { IsometricRoom } from '@/components/IsometricRoom';
import { FurnitureShop } from '@/components/FurnitureShop';
import { BottomSheet } from '@/components/BottomSheet';
import { useGameState } from '@/hooks/useGameState';
import { Menu, Sparkles, ListOrdered } from 'lucide-react';

const Index = () => {
  const {
    gameState,
    selectedFurniture,
    setSelectedFurniture,
    purchaseFurniture,
    placeFurniture,
    removeFurniture,
    availableFurniture,
  } = useGameState();

  const [activeSheet, setActiveSheet] = useState<string | null>(null);
  const [buildView, setBuildView] = useState<'main' | 'owned' | 'buy'>('main');
  const [slideDirection, setSlideDirection] = useState<'forward' | 'backward'>('forward');

  return (
    <div className="min-h-screen bg-background overflow-hidden font-bungee">
      {/* Top-right menu button */}
      <div 
        className="fixed z-50"
        style={{
          top: 'max(10px, env(safe-area-inset-top))',
          right: 'max(10px, env(safe-area-inset-right))'
        }}
      >
        <button 
          onClick={() => setActiveSheet('menu')}
          className="w-11 h-11 bg-white rounded-[10px] flex items-center justify-center"
        >
          <Menu className="w-5.5 h-5.5 text-foreground" />
        </button>
      </div>

      {/* Main viewport */}
      <div 
        className="fixed inset-0 grid place-items-center"
        style={{
          padding: 'max(12px, env(safe-area-inset-top)) max(12px, env(safe-area-inset-right)) max(82px, env(safe-area-inset-bottom)) max(12px, env(safe-area-inset-left))'
        }}
      >
        <div 
          className="relative w-full max-w-[760px]"
          style={{
            aspectRatio: '760/820',
            maxHeight: 'calc(100dvh - 106px)'
          }}
        >
          <div 
            className="absolute inset-0 pointer-events-none z-[1]"
            style={{
              background: 'url(/bg.svg) center/100% 100% no-repeat'
            }}
          />
          <div className="absolute inset-0 z-[2]">
            <IsometricRoom
              placedFurniture={gameState.placedFurniture}
              animals={gameState.animals}
              selectedFurniture={selectedFurniture}
              onTileClick={placeFurniture}
              onRemoveFurniture={removeFurniture}
            />
          </div>
        </div>
      </div>

      {/* HUD Buttons */}
      <div 
        className="fixed left-0 right-0 z-40 flex justify-between items-center px-4"
        style={{
          bottom: 'calc(14px + env(safe-area-inset-bottom))'
        }}
      >
        <div className="flex gap-2">
          <button 
            onClick={() => setActiveSheet('charms')}
            className="h-[54px] bg-white text-foreground rounded-[10px] px-3 flex items-center gap-2"
          >
            <span className="flex items-center gap-1.5">
              <span className="w-[22px] h-[22px] rounded-full bg-[#f3f1ff] text-[#6656f6] flex items-center justify-center">
                <Sparkles className="w-3.5 h-3.5" />
              </span>
              <span className="text-sm">{gameState.currency}</span>
            </span>
            <span className="w-px h-[22px] bg-black/10 mx-1.5" />
            <span className="flex items-center gap-1.5">
              <span className="w-[22px] h-[22px] rounded-full bg-[#f3f1ff] text-[#6656f6] flex items-center justify-center">
                <ListOrdered className="w-3.5 h-3.5" />
              </span>
              <span className="text-sm">{gameState.furniture.length}</span>
            </span>
          </button>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setActiveSheet('food')}
            className="w-[54px] h-[54px] bg-white rounded-[10px] flex items-center justify-center"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M5 11a7 7 0 0 0 14 0H5z"/>
              <path d="M4 11h16"/>
              <path d="M7 7h10"/>
            </svg>
          </button>
          <button 
            onClick={() => setActiveSheet('build')}
            className="w-[54px] h-[54px] bg-white rounded-[10px] flex items-center justify-center"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M16 3l5 5-3 3-5-5z"/>
              <path d="M13 6L4 15l-1 5 5-1 9-9"/>
            </svg>
          </button>
        </div>
      </div>

      {/* Bottom Sheets */}
      <BottomSheet 
        isOpen={activeSheet === 'menu'} 
        onClose={() => setActiveSheet(null)}
        title="Menu"
      >
        <div className="grid grid-cols-3 gap-2.5">
          <button 
            onClick={() => setActiveSheet('inventory')}
            className="bg-[#f7f7fb] rounded-[10px] p-3 text-center shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)] hover:bg-[#f1f1f9]"
          >
            <span className="block mt-1.5 text-xs">Inventory</span>
          </button>
          <div className="bg-[#f7f7fb] rounded-[10px] p-3 text-center shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)] hover:bg-[#f1f1f9]">
            <span className="block mt-1.5 text-xs">Settings</span>
          </div>
          <div className="bg-[#f7f7fb] rounded-[10px] p-3 text-center shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)] hover:bg-[#f1f1f9]">
            <span className="block mt-1.5 text-xs">Help</span>
          </div>
        </div>
      </BottomSheet>

      <BottomSheet 
        isOpen={activeSheet === 'build'} 
        onClose={() => {
          setActiveSheet(null);
          setBuildView('main');
        }}
        onBack={buildView !== 'main' ? () => {
          setSlideDirection('backward');
          setBuildView('main');
        } : undefined}
        title="Build"
        slideDirection={slideDirection}
      >
        {buildView === 'main' ? (
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => {
                setSlideDirection('forward');
                setBuildView('owned');
              }}
              className="bg-[#f7f7fb] rounded-[10px] p-6 text-center shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)] hover:bg-[#f1f1f9] flex flex-col items-center justify-center min-h-[140px] transition-colors"
            >
              <div className="text-3xl mb-2">📦</div>
              <span className="block text-sm font-bungee">OWNED<br/>ITEM</span>
            </button>
            <button
              onClick={() => {
                setSlideDirection('forward');
                setBuildView('buy');
              }}
              className="bg-[#f7f7fb] rounded-[10px] p-6 text-center shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)] hover:bg-[#f1f1f9] flex flex-col items-center justify-center min-h-[140px] transition-colors"
            >
              <div className="text-3xl mb-2">✨</div>
              <span className="block text-sm font-bungee">BUY<br/>NEW ITEM</span>
            </button>
          </div>
        ) : (
          <FurnitureShop
            furniture={buildView === 'buy' ? availableFurniture : gameState.furniture}
            currency={gameState.currency}
            selectedFurniture={selectedFurniture}
            mode={buildView}
            placedFurniture={gameState.placedFurniture}
            onSelect={(furniture) => {
              setSelectedFurniture(furniture);
              setActiveSheet(null);
              setBuildView('main');
            }}
            onPurchase={(furniture) => {
              purchaseFurniture(furniture);
            }}
          />
        )}
      </BottomSheet>

      <BottomSheet 
        isOpen={activeSheet === 'charms'} 
        onClose={() => setActiveSheet(null)}
        title="Charms"
      >
        <div className="grid grid-cols-3 gap-2.5">
          <div className="bg-[#f7f7fb] rounded-[10px] p-3 text-center shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)] hover:bg-[#f1f1f9]">
            <span className="block mt-1.5 text-xs">Luck</span>
          </div>
          <div className="bg-[#f7f7fb] rounded-[10px] p-3 text-center shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)] hover:bg-[#f1f1f9]">
            <span className="block mt-1.5 text-xs">Speed</span>
          </div>
          <div className="bg-[#f7f7fb] rounded-[10px] p-3 text-center shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)] hover:bg-[#f1f1f9]">
            <span className="block mt-1.5 text-xs">Wisdom</span>
          </div>
        </div>
      </BottomSheet>

      <BottomSheet 
        isOpen={activeSheet === 'food'} 
        onClose={() => setActiveSheet(null)}
        title="Food"
      >
        <div className="grid grid-cols-3 gap-2.5">
          <div className="bg-[#f7f7fb] rounded-[10px] p-3 text-center shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)] hover:bg-[#f1f1f9]">
            <span className="block mt-1.5 text-xs">Kibble</span>
          </div>
          <div className="bg-[#f7f7fb] rounded-[10px] p-3 text-center shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)] hover:bg-[#f1f1f9]">
            <span className="block mt-1.5 text-xs">Wet Food</span>
          </div>
          <div className="bg-[#f7f7fb] rounded-[10px] p-3 text-center shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)] hover:bg-[#f1f1f9]">
            <span className="block mt-1.5 text-xs">Treats</span>
          </div>
        </div>
      </BottomSheet>

      <BottomSheet 
        isOpen={activeSheet === 'inventory'} 
        onClose={() => setActiveSheet(null)}
        title="Your Inventory"
      >
        {gameState.furniture.length > 0 ? (
          <div className="grid grid-cols-3 gap-2.5">
            {gameState.furniture.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setSelectedFurniture(item);
                  setActiveSheet(null);
                }}
                className={`bg-[#f7f7fb] rounded-[10px] p-3 text-center shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)] hover:bg-[#f1f1f9] ${
                  selectedFurniture?.id === item.id ? 'ring-2 ring-primary' : ''
                }`}
              >
                <div 
                  className="w-full aspect-square rounded-lg mb-1.5 flex items-center justify-center"
                  style={{ backgroundColor: item.color }}
                >
                  <div className="text-2xl">🪑</div>
                </div>
                <span className="block text-xs">{item.name}</span>
              </button>
            ))}
          </div>
        ) : (
          <p className="text-center text-sm text-muted-foreground py-8">No furniture in inventory</p>
        )}
      </BottomSheet>
    </div>
  );
};

export default Index;
