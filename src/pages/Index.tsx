import { useState, useMemo } from 'react';
import { IsometricRoom } from '@/components/IsometricRoom';
import { FurnitureShop } from '@/components/FurnitureShop';
import { BottomSheet } from '@/components/BottomSheet';
import { useGameState } from '@/hooks/useGameState';
import { Menu, Sparkles, ListOrdered, ChevronLeft, ChevronRight, Check, X } from 'lucide-react';
import { Furniture, GridPosition } from '@/types/game';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { canPlaceFurniture } from '@/lib/gameLogic';
import { getCatalogByCategory } from '@/lib/catalogLoader';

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
  const [buildView, setBuildView] = useState<'main' | 'owned' | 'categories' | 'buy' | 'owned-categories'>('main');
  const [slideDirection, setSlideDirection] = useState<'forward' | 'backward'>('forward');
  const [selectedCategory, setSelectedCategory] = useState<'furniture' | 'walls' | 'land' | 'backdrop' | null>(null);
  const [selectedBuyItem, setSelectedBuyItem] = useState<Furniture | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [previewPosition, setPreviewPosition] = useState<GridPosition | null>(null);
  const [showPlacementConfirm, setShowPlacementConfirm] = useState(false);
  const [purchasedItem, setPurchasedItem] = useState<Furniture | null>(null);
  const [showPurchaseDialog, setShowPurchaseDialog] = useState(false);
  const [canPlaceItem, setCanPlaceItem] = useState(true);
  const [activeBackdropColor, setActiveBackdropColor] = useState<string>('#f8f8f8');
  const [activeWallImage, setActiveWallImage] = useState<string>('/bg.svg');

  const ITEMS_PER_PAGE = 6;
  
  const catalogItems = useMemo(() => {
    if (!selectedCategory) return availableFurniture;
    return getCatalogByCategory(selectedCategory);
  }, [selectedCategory, availableFurniture]);
  
  const totalPages = Math.ceil(catalogItems.length / ITEMS_PER_PAGE);
  const paginatedItems = catalogItems.slice(
    currentPage * ITEMS_PER_PAGE,
    (currentPage + 1) * ITEMS_PER_PAGE
  );

  return (
    <div className="min-h-screen bg-background overflow-hidden font-bungee" style={{ backgroundColor: activeBackdropColor }}>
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
              background: `url(${activeWallImage}) center/100% 100% no-repeat`
            }}
          />
          <div className="absolute inset-0 z-[2]">
            <IsometricRoom
              placedFurniture={gameState.placedFurniture}
              animals={gameState.animals}
              selectedFurniture={selectedFurniture}
              previewPosition={previewPosition}
              onTileClick={(position) => {
                if (selectedFurniture) {
                  setPreviewPosition(position);
                  setShowPlacementConfirm(true);
                  setCanPlaceItem(canPlaceFurniture(selectedFurniture, position, gameState.placedFurniture));
                }
              }}
              onTileHover={() => {}}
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
          if (buildView === 'buy') {
            setBuildView('categories');
          } else if (buildView === 'categories') {
            setBuildView('main');
            setSelectedCategory(null);
          } else if (buildView === 'owned-categories') {
            setBuildView('main');
            setSelectedCategory(null);
          } else if (buildView === 'owned') {
            setBuildView('owned-categories');
          } else {
            setBuildView('main');
          }
          setSelectedBuyItem(null);
          setCurrentPage(0);
        } : undefined}
        title={
          buildView === 'buy' ? 'Buy New Furniture' : 
          buildView === 'categories' ? 'Select Category' : 
          buildView === 'owned-categories' ? 'Select Category' :
          buildView === 'owned' ? 'Owned Item' : 
          'Build'
        }
        slideDirection={slideDirection}
        noAnimation={false}
      >
        {buildView === 'main' ? (
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => {
                setSlideDirection('forward');
                setBuildView('owned-categories');
              }}
              className="bg-[#f7f7fb] rounded-[10px] p-6 text-center shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)] hover:bg-[#f1f1f9] flex flex-col items-center justify-center min-h-[140px] transition-colors"
            >
              <div className="text-3xl mb-2">📦</div>
              <span className="block text-sm font-bungee">OWNED<br/>ITEM</span>
            </button>
            <button
              onClick={() => {
                setSlideDirection('forward');
                setBuildView('categories');
              }}
              className="bg-[#f7f7fb] rounded-[10px] p-6 text-center shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)] hover:bg-[#f1f1f9] flex flex-col items-center justify-center min-h-[140px] transition-colors"
            >
              <div className="text-3xl mb-2">✨</div>
              <span className="block text-sm font-bungee">BUY<br/>NEW ITEM</span>
            </button>
          </div>
        ) : buildView === 'owned-categories' ? (
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => {
                setSelectedCategory('furniture');
                setCurrentPage(0);
                setSlideDirection('forward');
                setBuildView('owned');
              }}
              className="bg-[#f7f7fb] rounded-[10px] p-6 text-center shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)] hover:bg-[#f1f1f9] flex flex-col items-center justify-center min-h-[140px] transition-colors"
            >
              <div className="text-3xl mb-2">🛋️</div>
              <span className="block text-sm font-bungee">FURNITURE</span>
            </button>
            <button
              onClick={() => {
                setSelectedCategory('walls');
                setCurrentPage(0);
                setSlideDirection('forward');
                setBuildView('owned');
              }}
              className="bg-[#f7f7fb] rounded-[10px] p-6 text-center shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)] hover:bg-[#f1f1f9] flex flex-col items-center justify-center min-h-[140px] transition-colors"
            >
              <div className="text-3xl mb-2">🧱</div>
              <span className="block text-sm font-bungee">WALLS</span>
            </button>
            <button
              onClick={() => {
                setSelectedCategory('land');
                setCurrentPage(0);
                setSlideDirection('forward');
                setBuildView('owned');
              }}
              className="bg-[#f7f7fb] rounded-[10px] p-6 text-center shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)] hover:bg-[#f1f1f9] flex flex-col items-center justify-center min-h-[140px] transition-colors"
            >
              <div className="text-3xl mb-2">🌱</div>
              <span className="block text-sm font-bungee">LAND</span>
            </button>
            <button
              onClick={() => {
                setSelectedCategory('backdrop');
                setCurrentPage(0);
                setSlideDirection('forward');
                setBuildView('owned');
              }}
              className="bg-[#f7f7fb] rounded-[10px] p-6 text-center shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)] hover:bg-[#f1f1f9] flex flex-col items-center justify-center min-h-[140px] transition-colors"
            >
              <div className="text-3xl mb-2">🖼️</div>
              <span className="block text-sm font-bungee">BACKDROP</span>
            </button>
          </div>
        ) : buildView === 'categories' ? (
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => {
                setSelectedCategory('furniture');
                setCurrentPage(0);
                setSlideDirection('forward');
                setBuildView('buy');
              }}
              className="bg-[#f7f7fb] rounded-[10px] p-6 text-center shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)] hover:bg-[#f1f1f9] flex flex-col items-center justify-center min-h-[140px] transition-colors"
            >
              <div className="text-3xl mb-2">🛋️</div>
              <span className="block text-sm font-bungee">FURNITURE</span>
            </button>
            <button
              onClick={() => {
                setSelectedCategory('walls');
                setCurrentPage(0);
                setSlideDirection('forward');
                setBuildView('buy');
              }}
              className="bg-[#f7f7fb] rounded-[10px] p-6 text-center shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)] hover:bg-[#f1f1f9] flex flex-col items-center justify-center min-h-[140px] transition-colors"
            >
              <div className="text-3xl mb-2">🧱</div>
              <span className="block text-sm font-bungee">WALLS</span>
            </button>
            <button
              onClick={() => {
                setSelectedCategory('land');
                setCurrentPage(0);
                setSlideDirection('forward');
                setBuildView('buy');
              }}
              className="bg-[#f7f7fb] rounded-[10px] p-6 text-center shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)] hover:bg-[#f1f1f9] flex flex-col items-center justify-center min-h-[140px] transition-colors"
            >
              <div className="text-3xl mb-2">🌱</div>
              <span className="block text-sm font-bungee">LAND</span>
            </button>
            <button
              onClick={() => {
                setSelectedCategory('backdrop');
                setCurrentPage(0);
                setSlideDirection('forward');
                setBuildView('buy');
              }}
              className="bg-[#f7f7fb] rounded-[10px] p-6 text-center shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)] hover:bg-[#f1f1f9] flex flex-col items-center justify-center min-h-[140px] transition-colors"
            >
              <div className="text-3xl mb-2">🖼️</div>
              <span className="block text-sm font-bungee">BACKDROP</span>
            </button>
          </div>
        ) : buildView === 'buy' ? (
          <div className="space-y-3">
            {/* Items Grid */}
            <div className="grid grid-cols-3 gap-2">
              {paginatedItems.map((item) => {
                const canAfford = gameState.currency >= item.cost;
                const isSelected = selectedBuyItem?.id === item.id;
                
                return (
                  <button
                    key={item.id}
                    onClick={() => setSelectedBuyItem(item)}
                    className={`bg-[#f7f7fb] rounded-[10px] p-2.5 text-center shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)] transition-all hover:bg-[#f1f1f9] cursor-pointer ${
                      isSelected ? 'ring-2 ring-[#6656f6]' : ''
                    }`}
                  >
                    <div 
                      className="w-full aspect-square rounded-lg mb-1.5 flex items-center justify-center"
                      style={{ backgroundColor: item.color }}
                    >
                      <img src={item.image} alt={item.name} className="w-12 h-12 object-contain" />
                    </div>
                    <h3 className="text-[10px] mb-1 font-bungee uppercase leading-tight">{item.name}</h3>
                    <div className="flex items-center justify-center gap-1 text-[10px]">
                      <Sparkles className="w-2.5 h-2.5 text-[#6656f6]" />
                      <span className="font-bold">{item.cost}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-3">
                <button
                  onClick={() => setCurrentPage(Math.max(0, currentPage - 1))}
                  disabled={currentPage === 0}
                  className="p-1 disabled:opacity-30"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-xs font-bold">
                  {currentPage + 1}/{totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage(Math.min(totalPages - 1, currentPage + 1))}
                  disabled={currentPage === totalPages - 1}
                  className="p-1 disabled:opacity-30"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Description */}
            <div className="bg-[#f7f7fb] rounded-[10px] p-3 shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)] min-h-[70px] flex flex-col items-center justify-center text-center">
              <h3 className="text-[10px] font-bungee uppercase mb-1.5">DESCRIPTION</h3>
              <p className="text-[10px] text-muted-foreground leading-relaxed">
                {selectedBuyItem ? selectedBuyItem.name : 'select an item'}
              </p>
            </div>

            {/* Buy Button */}
            <button
              onClick={() => {
                if (selectedBuyItem && gameState.currency >= selectedBuyItem.cost) {
                  purchaseFurniture(selectedBuyItem, (newFurniture) => {
                    setPurchasedItem(newFurniture);
                    setShowPurchaseDialog(true);
                  });
                  setSelectedBuyItem(null);
                }
              }}
              disabled={!selectedBuyItem || (selectedBuyItem && gameState.currency < selectedBuyItem.cost)}
              className={`w-full h-11 rounded-[10px] font-bungee text-xs uppercase transition-colors ${
                selectedBuyItem && gameState.currency >= selectedBuyItem.cost
                  ? 'bg-[#6656f6] text-white hover:bg-[#5545e5]'
                  : 'bg-[#e8e8ed] text-[#a0a0a8] cursor-not-allowed'
              }`}
            >
              {!selectedBuyItem 
                ? 'SELECT AN ITEM'
                : gameState.currency >= selectedBuyItem.cost
                  ? `BUY FOR ${selectedBuyItem.cost}`
                  : 'INSUFFICIENT FUNDS'}
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {/* Items Grid */}
            <div className="grid grid-cols-3 gap-2">
              {(() => {
                // Get catalog items for selected category
                const categoryItems = selectedCategory ? getCatalogByCategory(selectedCategory) : [];
                
                // Combine inventory and placed furniture for owned view, filtered by category
                const placedFurnitureList = Array.from(gameState.placedFurniture.values())
                  .filter((item, index, self) => 
                    index === self.findIndex(f => f.id === item.id)
                  );
                const allOwnedFurniture = [...gameState.furniture, ...placedFurnitureList];
                
                // Filter by category
                const filteredOwned = selectedCategory 
                  ? allOwnedFurniture.filter(item => categoryItems.some(cat => item.id.startsWith(cat.id)))
                  : allOwnedFurniture;
                
                return filteredOwned.slice(currentPage * ITEMS_PER_PAGE, (currentPage + 1) * ITEMS_PER_PAGE).map((item) => {
                  const isPlaced = Array.from(gameState.placedFurniture.values()).some(placed => placed.id === item.id);
                  const isSelected = selectedFurniture?.id === item.id;
                  
                  return (
                    <button
                      key={item.id}
                      onClick={() => setSelectedFurniture(item)}
                      className={`bg-[#f7f7fb] rounded-[10px] p-2.5 text-center shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)] transition-all hover:bg-[#f1f1f9] cursor-pointer ${
                        isSelected ? 'ring-2 ring-[#6656f6]' : ''
                      } ${isPlaced ? 'opacity-50' : ''}`}
                    >
                      <div 
                        className="w-full aspect-square rounded-lg mb-1.5 flex items-center justify-center"
                        style={{ backgroundColor: item.color }}
                      >
                        <img src={item.image} alt={item.name} className="w-12 h-12 object-contain" />
                      </div>
                      <h3 className="text-[10px] mb-1 font-bungee uppercase leading-tight">{item.name}</h3>
                      <div className="flex items-center justify-center gap-1 text-[10px]">
                        <Sparkles className="w-2.5 h-2.5 text-[#6656f6]" />
                        <span className="font-bold">{item.cost}</span>
                      </div>
                    </button>
                  );
                });
              })()}
            </div>

            {/* Pagination */}
            {(() => {
              const categoryItems = selectedCategory ? getCatalogByCategory(selectedCategory) : [];
              const placedFurnitureList = Array.from(gameState.placedFurniture.values())
                .filter((item, index, self) => 
                  index === self.findIndex(f => f.id === item.id)
                );
              const allOwnedFurniture = [...gameState.furniture, ...placedFurnitureList];
              const filteredOwned = selectedCategory 
                ? allOwnedFurniture.filter(item => categoryItems.some(cat => item.id.startsWith(cat.id)))
                : allOwnedFurniture;
              const totalOwnedPages = Math.ceil(filteredOwned.length / ITEMS_PER_PAGE);
              return totalOwnedPages > 1 && (
                <div className="flex items-center justify-center gap-3">
                  <button
                    onClick={() => setCurrentPage(Math.max(0, currentPage - 1))}
                    disabled={currentPage === 0}
                    className="p-1 disabled:opacity-30"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-xs font-bold">
                    {currentPage + 1}/{totalOwnedPages}
                  </span>
                  <button
                    onClick={() => setCurrentPage(Math.min(totalOwnedPages - 1, currentPage + 1))}
                    disabled={currentPage === totalOwnedPages - 1}
                    className="p-1 disabled:opacity-30"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              );
            })()}

            {/* Description */}
            <div className="bg-[#f7f7fb] rounded-[10px] p-3 shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)] min-h-[70px] flex flex-col items-center justify-center text-center">
              <h3 className="text-[10px] font-bungee uppercase mb-1.5">DESCRIPTION</h3>
              <p className="text-[10px] text-muted-foreground leading-relaxed">
                {selectedFurniture ? selectedFurniture.description : 'select an item'}
              </p>
            </div>

            {/* Place/Remove Button */}
            <button
              onClick={() => {
                if (selectedFurniture) {
                  const isPlaced = Array.from(gameState.placedFurniture.entries()).find(([_, placed]) => placed.id === selectedFurniture.id);
                  
                  // Check if it's a backdrop or wall that should take immediate effect
                  const backdropItems = getCatalogByCategory('backdrop');
                  const wallItems = getCatalogByCategory('walls');
                  const isBackdrop = backdropItems.some(item => selectedFurniture.id.startsWith(item.id));
                  const isWall = wallItems.some(item => selectedFurniture.id.startsWith(item.id));
                  
                  if (isPlaced) {
                    // Remove the furniture
                    const [posKey, placedItem] = isPlaced;
                    if (placedItem.position) {
                      removeFurniture(placedItem.position);
                      setSelectedFurniture(null);
                    }
                  } else {
                    // Apply immediate effect for backdrop and walls
                    if (isBackdrop) {
                      setActiveBackdropColor(selectedFurniture.color);
                      setSelectedFurniture(null);
                      setActiveSheet(null);
                      setBuildView('main');
                    } else if (isWall) {
                      setActiveWallImage(selectedFurniture.image);
                      setSelectedFurniture(null);
                      setActiveSheet(null);
                      setBuildView('main');
                    } else {
                      // Place the furniture normally
                      setActiveSheet(null);
                      setBuildView('main');
                    }
                  }
                }
              }}
              disabled={!selectedFurniture}
              className={`w-full h-11 rounded-[10px] font-bungee text-xs uppercase transition-colors ${
                selectedFurniture
                  ? 'bg-[#6656f6] text-white hover:bg-[#5545e5]'
                  : 'bg-[#e8e8ed] text-[#a0a0a8] cursor-not-allowed'
              }`}
            >
              {!selectedFurniture 
                ? 'SELECT AN ITEM' 
                : Array.from(gameState.placedFurniture.values()).some(placed => placed.id === selectedFurniture.id)
                  ? 'REMOVE'
                  : (() => {
                      const backdropItems = getCatalogByCategory('backdrop');
                      const wallItems = getCatalogByCategory('walls');
                      const isBackdrop = backdropItems.some(item => selectedFurniture.id.startsWith(item.id));
                      const isWall = wallItems.some(item => selectedFurniture.id.startsWith(item.id));
                      return isBackdrop || isWall ? 'APPLY' : 'PLACE ITEM';
                    })()}
            </button>
          </div>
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
                  <img src={item.image} alt={item.name} className="w-12 h-12 object-contain" />
                </div>
                <span className="block text-xs">{item.name}</span>
              </button>
            ))}
          </div>
        ) : (
          <p className="text-center text-sm text-muted-foreground py-8">No furniture in inventory</p>
        )}
      </BottomSheet>

      {/* Placement Confirmation Buttons */}
      {showPlacementConfirm && (
        <div 
          className="fixed left-0 right-0 z-50 px-4 pb-safe animate-scale-in"
          style={{
            bottom: 'calc(78px + env(safe-area-inset-bottom))'
          }}
        >
          <div className="flex gap-2 max-w-md mx-auto justify-center">
            <button
              onClick={() => {
                setShowPlacementConfirm(false);
                setPreviewPosition(null);
                setSelectedFurniture(null);
              }}
              className="w-12 h-12 rounded-full bg-white/95 backdrop-blur-sm text-foreground hover:bg-white shadow-lg transition-all flex items-center justify-center"
            >
              <X className="w-6 h-6" strokeWidth={2.5} />
            </button>
            <button
              onClick={() => {
                if (previewPosition && canPlaceItem) {
                  placeFurniture(previewPosition);
                  setShowPlacementConfirm(false);
                  setPreviewPosition(null);
                }
              }}
              disabled={!canPlaceItem}
              className={`w-12 h-12 rounded-full shadow-lg transition-all flex items-center justify-center ${
                canPlaceItem 
                  ? 'bg-[#6656f6] text-white hover:bg-[#5545e5]' 
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed opacity-50'
              }`}
            >
              <Check className="w-6 h-6" strokeWidth={2.5} />
            </button>
          </div>
        </div>
      )}

      {/* Purchase Confirmation Dialog */}
      <Dialog open={showPurchaseDialog} onOpenChange={setShowPurchaseDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-bungee text-center">ITEM PURCHASED!</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {purchasedItem && (
              <>
                <div className="flex flex-col items-center gap-3">
                  <div 
                    className="w-24 h-24 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: purchasedItem.color }}
                  >
                    <img src={purchasedItem.image} alt={purchasedItem.name} className="w-16 h-16 object-contain" />
                  </div>
                  <h3 className="font-bungee text-lg uppercase">{purchasedItem.name}</h3>
                  <p className="text-sm text-muted-foreground text-center">
                    {purchasedItem.description}
                  </p>
                </div>
                <button
                  onClick={() => {
                    // Check if it's a backdrop or wall
                    const backdropItems = getCatalogByCategory('backdrop');
                    const wallItems = getCatalogByCategory('walls');
                    const isBackdrop = backdropItems.some(item => purchasedItem.id.startsWith(item.id));
                    const isWall = wallItems.some(item => purchasedItem.id.startsWith(item.id));
                    
                    if (isBackdrop) {
                      setActiveBackdropColor(purchasedItem.color);
                      setShowPurchaseDialog(false);
                      setActiveSheet(null);
                      setBuildView('main');
                    } else if (isWall) {
                      setActiveWallImage(purchasedItem.image);
                      setShowPurchaseDialog(false);
                      setActiveSheet(null);
                      setBuildView('main');
                    } else {
                      setSelectedFurniture(purchasedItem);
                      setShowPurchaseDialog(false);
                      setActiveSheet(null);
                      setBuildView('main');
                    }
                  }}
                  className="w-full h-11 rounded-[10px] bg-[#6656f6] text-white hover:bg-[#5545e5] font-bungee text-xs uppercase transition-colors"
                >
                  {(() => {
                    const backdropItems = getCatalogByCategory('backdrop');
                    const wallItems = getCatalogByCategory('walls');
                    const isBackdrop = backdropItems.some(item => purchasedItem.id.startsWith(item.id));
                    const isWall = wallItems.some(item => purchasedItem.id.startsWith(item.id));
                    return isBackdrop || isWall ? 'APPLY NOW' : 'PLACE ITEM';
                  })()}
                </button>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Index;
