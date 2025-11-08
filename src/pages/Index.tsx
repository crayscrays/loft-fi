import { useState } from 'react';
import { IsometricRoom } from '@/components/IsometricRoom';
import { FurnitureShop } from '@/components/FurnitureShop';
import { BottomSheet } from '@/components/BottomSheet';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useGameState } from '@/hooks/useGameState';
import { Menu, Sparkles, ListOrdered, ChevronLeft, ChevronRight, Check, X } from 'lucide-react';
import { Furniture, GridPosition } from '@/types/game';
import '@/styles/index-page.css';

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
  const [selectedBuyItem, setSelectedBuyItem] = useState<Furniture | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [previewPosition, setPreviewPosition] = useState<GridPosition | null>(null);
  const [showPlacementConfirm, setShowPlacementConfirm] = useState(false);
  const [purchaseConfirmItem, setPurchaseConfirmItem] = useState<Furniture | null>(null);

  const ITEMS_PER_PAGE = 6;
  const totalPages = Math.ceil(availableFurniture.length / ITEMS_PER_PAGE);
  const paginatedItems = availableFurniture.slice(
    currentPage * ITEMS_PER_PAGE,
    (currentPage + 1) * ITEMS_PER_PAGE
  );

  return (
    <div className="min-h-screen bg-background overflow-hidden font-bungee">
      {/* Top-right menu button */}
      <div className="menu-button-wrapper">
        <button 
          onClick={() => setActiveSheet('menu')}
          className="menu-button"
        >
          <Menu className="menu-icon" />
        </button>
      </div>

      {/* Main viewport */}
      <div className="main-viewport">
        <div className="viewport-container">
          <div className="bg-overlay" />
          <div className="room-container">
            <IsometricRoom
              placedFurniture={gameState.placedFurniture}
              animals={gameState.animals}
              selectedFurniture={selectedFurniture}
              previewPosition={previewPosition}
              onTileClick={(position) => {
                if (selectedFurniture) {
                  setPreviewPosition(position);
                  setShowPlacementConfirm(true);
                }
              }}
              onTileHover={() => {}}
              onRemoveFurniture={removeFurniture}
            />
          </div>
        </div>
      </div>

      {/* HUD Buttons */}
      <div className="hud-buttons">
        <div className="flex gap-2">
          <button 
            onClick={() => setActiveSheet('charms')}
            className="hud-stats-button"
          >
            <span className="flex items-center gap-1.5">
              <span className="stat-icon-wrapper">
                <Sparkles className="stat-icon" />
              </span>
              <span className="stat-value">{gameState.currency}</span>
            </span>
            <span className="stat-divider" />
            <span className="flex items-center gap-1.5">
              <span className="stat-icon-wrapper">
                <ListOrdered className="stat-icon" />
              </span>
              <span className="stat-value">{gameState.furniture.length}</span>
            </span>
          </button>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setActiveSheet('food')}
            className="hud-action-button"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M5 11a7 7 0 0 0 14 0H5z"/>
              <path d="M4 11h16"/>
              <path d="M7 7h10"/>
            </svg>
          </button>
          <button 
            onClick={() => setActiveSheet('build')}
            className="hud-action-button"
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
            className="menu-card-button"
          >
            <span className="menu-card-label">Inventory</span>
          </button>
          <div className="menu-card-button">
            <span className="menu-card-label">Settings</span>
          </div>
          <div className="menu-card-button">
            <span className="menu-card-label">Help</span>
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
          setSelectedBuyItem(null);
          setCurrentPage(0);
        } : undefined}
        title={buildView === 'buy' ? 'Buy New Furniture' : buildView === 'owned' ? 'Owned Item' : 'Build'}
        slideDirection={slideDirection}
        noAnimation={false}
      >
        {buildView === 'main' ? (
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => {
                setSlideDirection('forward');
                setBuildView('owned');
              }}
              className="build-mode-button"
            >
              <div className="build-mode-emoji">📦</div>
              <span className="build-mode-label">OWNED<br/>ITEM</span>
            </button>
            <button
              onClick={() => {
                setSlideDirection('forward');
                setBuildView('buy');
              }}
              className="build-mode-button"
            >
              <div className="build-mode-emoji">✨</div>
              <span className="build-mode-label">BUY<br/>NEW ITEM</span>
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
                    className={`item-card ${isSelected ? 'selected' : ''}`}
                  >
                    <div 
                      className="item-preview"
                      style={{ backgroundColor: item.color }}
                    >
                      <div className="item-emoji">🪑</div>
                    </div>
                    <h3 className="item-name">{item.name}</h3>
                    <div className="item-cost">
                      <Sparkles className="cost-icon" />
                      <span className="cost-value">{item.cost}</span>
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
                  className="pagination-button"
                >
                  <ChevronLeft className="pagination-icon" />
                </button>
                <span className="pagination-text">
                  {currentPage + 1}/{totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage(Math.min(totalPages - 1, currentPage + 1))}
                  disabled={currentPage === totalPages - 1}
                  className="pagination-button"
                >
                  <ChevronRight className="pagination-icon" />
                </button>
              </div>
            )}

            {/* Description */}
            <div className="description-box">
              <h3 className="description-title">DESCRIPTION</h3>
              <p className="description-text">
                {selectedBuyItem ? selectedBuyItem.name : 'select an item'}
              </p>
            </div>

            {/* Buy Button */}
            <button
              onClick={() => {
                if (selectedBuyItem && gameState.currency >= selectedBuyItem.cost) {
                  purchaseFurniture(selectedBuyItem);
                  setPurchaseConfirmItem(selectedBuyItem);
                  setSelectedBuyItem(null);
                }
              }}
              disabled={!selectedBuyItem || (selectedBuyItem && gameState.currency < selectedBuyItem.cost)}
              className={`action-button ${
                selectedBuyItem && gameState.currency >= selectedBuyItem.cost
                  ? 'primary'
                  : 'disabled'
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
                // Combine inventory and placed furniture for owned view
                const placedFurnitureList = Array.from(gameState.placedFurniture.values())
                  .filter((item, index, self) => 
                    index === self.findIndex(f => f.id === item.id)
                  );
                const allOwnedFurniture = [...gameState.furniture, ...placedFurnitureList];
                return allOwnedFurniture.slice(currentPage * ITEMS_PER_PAGE, (currentPage + 1) * ITEMS_PER_PAGE).map((item) => {
                  const isPlaced = Array.from(gameState.placedFurniture.values()).some(placed => placed.id === item.id);
                  const isSelected = selectedFurniture?.id === item.id;
                  
                  return (
                    <button
                      key={item.id}
                      onClick={() => setSelectedFurniture(item)}
                      className={`item-card ${isSelected ? 'selected' : ''} ${isPlaced ? 'placed' : ''}`}
                    >
                      <div 
                        className="item-preview"
                        style={{ backgroundColor: item.color }}
                      >
                        <div className="item-emoji">🪑</div>
                      </div>
                      <h3 className="item-name">{item.name}</h3>
                      <div className="item-cost">
                        <Sparkles className="cost-icon" />
                        <span className="cost-value">{item.cost}</span>
                      </div>
                    </button>
                  );
                });
              })()}
            </div>

            {/* Pagination */}
            {(() => {
              const placedFurnitureList = Array.from(gameState.placedFurniture.values())
                .filter((item, index, self) => 
                  index === self.findIndex(f => f.id === item.id)
                );
              const totalOwnedItems = gameState.furniture.length + placedFurnitureList.length;
              const totalOwnedPages = Math.ceil(totalOwnedItems / ITEMS_PER_PAGE);
              return totalOwnedPages > 1 && (
                <div className="flex items-center justify-center gap-3">
                  <button
                    onClick={() => setCurrentPage(Math.max(0, currentPage - 1))}
                    disabled={currentPage === 0}
                    className="pagination-button"
                  >
                    <ChevronLeft className="pagination-icon" />
                  </button>
                  <span className="pagination-text">
                    {currentPage + 1}/{totalOwnedPages}
                  </span>
                  <button
                    onClick={() => setCurrentPage(Math.min(totalOwnedPages - 1, currentPage + 1))}
                    disabled={currentPage === totalOwnedPages - 1}
                    className="pagination-button"
                  >
                    <ChevronRight className="pagination-icon" />
                  </button>
                </div>
              );
            })()}

            {/* Description */}
            <div className="description-box">
              <h3 className="description-title">DESCRIPTION</h3>
              <p className="description-text">
                {selectedFurniture ? selectedFurniture.description : 'select an item'}
              </p>
            </div>

            {/* Place/Remove Button */}
            <button
              onClick={() => {
                if (selectedFurniture) {
                  const isPlaced = Array.from(gameState.placedFurniture.entries()).find(([_, placed]) => placed.id === selectedFurniture.id);
                  if (isPlaced) {
                    // Remove the furniture
                    const [posKey, placedItem] = isPlaced;
                    if (placedItem.position) {
                      removeFurniture(placedItem.position);
                      setSelectedFurniture(null);
                    }
                  } else {
                    // Place the furniture
                    setActiveSheet(null);
                    setBuildView('main');
                  }
                }
              }}
              disabled={!selectedFurniture}
              className={`action-button ${
                selectedFurniture
                  ? 'primary'
                  : 'disabled'
              }`}
            >
              {!selectedFurniture 
                ? 'SELECT AN ITEM' 
                : Array.from(gameState.placedFurniture.values()).some(placed => placed.id === selectedFurniture.id)
                  ? 'REMOVE'
                  : 'PLACE ITEM'}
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
          <div className="menu-card-button">
            <span className="menu-card-label">Luck</span>
          </div>
          <div className="menu-card-button">
            <span className="menu-card-label">Speed</span>
          </div>
          <div className="menu-card-button">
            <span className="menu-card-label">Wisdom</span>
          </div>
        </div>
      </BottomSheet>

      <BottomSheet 
        isOpen={activeSheet === 'food'} 
        onClose={() => setActiveSheet(null)}
        title="Food"
      >
        <div className="grid grid-cols-3 gap-2.5">
          <div className="menu-card-button">
            <span className="menu-card-label">Kibble</span>
          </div>
          <div className="menu-card-button">
            <span className="menu-card-label">Wet Food</span>
          </div>
          <div className="menu-card-button">
            <span className="menu-card-label">Treats</span>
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
                className={`item-card ${
                  selectedFurniture?.id === item.id ? 'selected' : ''
                }`}
              >
                <div 
                  className="item-preview"
                  style={{ backgroundColor: item.color }}
                >
                  <div className="item-emoji">🪑</div>
                </div>
                <span className="item-name">{item.name}</span>
              </button>
            ))}
          </div>
        ) : (
          <p className="text-center text-sm text-muted-foreground py-8">No furniture in inventory</p>
        )}
      </BottomSheet>

      {/* Purchase Confirmation Dialog */}
      <Dialog open={!!purchaseConfirmItem} onOpenChange={(open) => !open && setPurchaseConfirmItem(null)}>
        <DialogContent className="sm:max-w-md">
          <button
            onClick={() => setPurchaseConfirmItem(null)}
            className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground"
          >
            <X className="h-4 w-4" />
            <span className="sr-only">Close</span>
          </button>
          <DialogHeader>
            <DialogTitle className="text-center text-lg font-bungee">Item Purchased!</DialogTitle>
          </DialogHeader>
          {purchaseConfirmItem && (
            <div className="flex flex-col items-center gap-4 py-4">
              <div 
                className="w-24 h-24 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: purchaseConfirmItem.color }}
              >
                <div className="text-4xl">🪑</div>
              </div>
              <div className="text-center">
                <h3 className="font-bungee text-base mb-1">{purchaseConfirmItem.name}</h3>
                <p className="text-sm text-muted-foreground">{purchaseConfirmItem.description}</p>
              </div>
              <button
                onClick={() => {
                  setSelectedFurniture(purchaseConfirmItem);
                  setPurchaseConfirmItem(null);
                  setActiveSheet(null);
                  setBuildView('main');
                }}
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90 h-11 px-8 rounded-md font-bungee transition-colors"
              >
                PLACE
              </button>
            </div>
          )}
        </DialogContent>
      </Dialog>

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
                if (previewPosition) {
                  placeFurniture(previewPosition);
                  setShowPlacementConfirm(false);
                  setPreviewPosition(null);
                }
              }}
              className="w-12 h-12 rounded-full bg-primary text-primary-foreground hover:opacity-90 shadow-lg transition-all flex items-center justify-center"
            >
              <Check className="w-6 h-6" strokeWidth={2.5} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Index;
