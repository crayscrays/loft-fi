import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { IsometricRoom } from '@/components/IsometricRoom';
import { FurnitureShop } from '@/components/FurnitureShop';
import { BottomSheet } from '@/components/BottomSheet';
import { LoginScreen } from '@/components/LoginScreen';
import { useGameState } from '@/hooks/useGameState';
import { useAuth } from '@/contexts/AuthContext';
import { Menu, Sparkles, ListOrdered, ChevronLeft, ChevronRight, Check, X, LogOut, User, Coins } from 'lucide-react';
import { Furniture, GridPosition } from '@/types/game';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { canPlaceFurniture, getPositionKey } from '@/lib/gameLogic';
import { getCatalogByCategory, getDefaultRoom, getDefaultGround, getDefaultBackdrop } from '@/lib/catalogLoader';
import { getMenuImage, getAssetImage } from '@/lib/utils';
import iconOwned from '@/assets/icons/icon_owned.svg';
import iconBuyNew from '@/assets/icons/icon_buy_new.svg';
import iconFurniture from '@/assets/icons/icon_furniture.svg';
import iconRoom from '@/assets/icons/icon_room.svg';
import iconLand from '@/assets/icons/icon_land.svg';
import iconBackdrop from '@/assets/icons/icon_backdrop.svg';
import bowlDefault from '@/assets/food/world/bowl-default.svg';
import bowlMenu from '@/assets/food/menu/bowl-default.svg';
import charmIcon from '@/assets/charms/charm.svg';
import charmProIcon from '@/assets/charms/charmpro.svg';

const Index = () => {
  const { user, userData, loading: authLoading, logout } = useAuth();
  const navigate = useNavigate();
  const game = useGameState();
  const {
    gameState,
    selectedFurniture,
    setSelectedFurniture,
    purchaseFurniture,
    placeFurniture,
    removeFurniture,
    availableFurniture,
    forceSave,
    setActiveBackdropColor,
    setActiveWallImage,
    setActiveGroundImage,
    purchaseFood,
  } = game;

  const [activeSheet, setActiveSheet] = useState<string | null>(null);
  const [buildView, setBuildView] = useState<'main' | 'categories' | 'owned-categories' | 'owned' | 'buy'>('main');
  const [selectedCategory, setSelectedCategory] = useState<'furniture' | 'rooms' | 'land' | 'backdrop' | null>(null);
  const [selectedBuyItem, setSelectedBuyItem] = useState<Furniture | null>(null);
  const [slideDirection, setSlideDirection] = useState<'forward' | 'backward'>('forward');
  const [currentPage, setCurrentPage] = useState(0);
  const [previewPosition, setPreviewPosition] = useState<GridPosition | null>(null);
  const [canPlaceItem, setCanPlaceItem] = useState(false);
  const [showPlacementConfirm, setShowPlacementConfirm] = useState(false);
  const [inventoryPage, setInventoryPage] = useState(0);
  const [inventoryCategory, setInventoryCategory] = useState<'furniture' | 'rooms' | 'land' | 'backdrop'>('furniture');
  const [ownedView, setOwnedView] = useState<'grid' | 'details'>('grid');
  const [ownedSelectedItem, setOwnedSelectedItem] = useState<Furniture | null>(null);
  const [ownedItemPage, setOwnedItemPage] = useState(0);
  const [ownedCategory, setOwnedCategory] = useState<'furniture' | 'rooms' | 'land' | 'backdrop'>('furniture');
  const [expandedDescriptionId, setExpandedDescriptionId] = useState<string | null>(null);
  const [purchasedItem, setPurchasedItem] = useState<Furniture | null>(null);
  const [showPurchaseDialog, setShowPurchaseDialog] = useState(false);
  const [selectedFoodIndex, setSelectedFoodIndex] = useState(0);
  
  const foodOptions = ['Kibble', 'Wet Food', 'Treats'];
  const foodCosts = [5, 8, 10]; // Costs for each food option

  const resetPlacementState = () => {
    setSelectedFurniture(null);
    setPreviewPosition(null);
    setShowPlacementConfirm(false);
    setCanPlaceItem(false);
  };

  const ITEMS_PER_PAGE = 4; // 2x2 grid
  
  const catalogItems = useMemo(() => {
    let items;
    if (!selectedCategory) {
      items = availableFurniture;
    } else {
      items = getCatalogByCategory(selectedCategory);
    }
    
    if (buildView === 'buy') {
      items = items.filter(item => {
        if (item.cost === 0 || item.id.startsWith('default-')) {
          return false;
        }
        return true;
      });
    }
    
    return items;
  }, [selectedCategory, availableFurniture, buildView, gameState.furniture]);

  // Show login screen if not authenticated
  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginScreen />;
  }
  
  const totalPages = Math.ceil(catalogItems.length / ITEMS_PER_PAGE);
  const paginatedItems = catalogItems.slice(
    currentPage * ITEMS_PER_PAGE,
    (currentPage + 1) * ITEMS_PER_PAGE
  );

  return (
    <div className="min-h-screen bg-background overflow-hidden font-bungee" style={{ backgroundColor: gameState.activeBackdropColor }}>
      {/* Top-right menu button and user profile */}
      <div 
        className="fixed z-50 flex gap-2"
        style={{
          top: 'max(10px, env(safe-area-inset-top))',
          right: 'max(10px, env(safe-area-inset-right))'
        }}
      >
        <button 
          onClick={() => setActiveSheet('menu')}
          className="w-11 h-11 bg-white rounded-[10px] flex items-center justify-center shadow-sm"
        >
          <Menu className="w-5.5 h-5.5 text-foreground" />
        </button>
        
        {/* User Profile Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="w-11 h-11 bg-white rounded-[10px] flex items-center justify-center shadow-sm overflow-hidden">
              <Avatar className="w-full h-full">
                <AvatarImage src={userData?.photoURL || undefined} alt={userData?.displayName || 'User'} />
                <AvatarFallback>
                  {userData?.displayName?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase() || 'U'}
                </AvatarFallback>
              </Avatar>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <div className="px-2 py-1.5">
              <p className="text-sm font-medium">{userData?.displayName || 'User'}</p>
              <p className="text-xs text-muted-foreground">{userData?.email || user?.email}</p>
            </div>
            <DropdownMenuItem
              onClick={async () => {
              try {
                await logout();
                await forceSave();
              } catch (error) {
                console.error('Error during logout:', error);
              }
              }}
              className="cursor-pointer"
            >
              <LogOut className="mr-2 h-4 w-4" />
              <span>Log out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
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
          {/* Ground layer - positioned below */}
          <img 
            src={gameState.activeGroundImage}
            alt="Ground"
            className="absolute left-1/2 top-0 pointer-events-none z-[0]"
            style={{
              width: '100%',
              height: 'auto',
              transform: 'translate(-50%, 65%) scale(1.7)',
              transformOrigin: '50% 0%'
            }}
          />
          {/* Food bowl - same placement as ground but higher z-index */}
          <img 
            src={bowlDefault}
            alt="Food Bowl"
            className="absolute left-1/2 top-0 pointer-events-none z-[2]"
            style={{
              width: '100%',
              height: 'auto',
              transform: 'translate(-50%, 65%) scale(1.7)',
              transformOrigin: '50% 0%'
            }}
          />
          <div 
            className="absolute inset-0 pointer-events-none z-[1]"
            style={{
              backgroundImage: gameState.activeWallImage ? `url(${gameState.activeWallImage})` : 'none',
              backgroundSize: '100% 100%',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat'
            }}
          />
          <div className="absolute inset-0 z-[2]">
            <IsometricRoom
              placedFurniture={gameState.placedFurniture}
              animals={gameState.animals}
              selectedFurniture={selectedFurniture}
              previewPosition={previewPosition}
              onTileHover={(position) => {
                if (selectedFurniture) {
                  setPreviewPosition(position);
                }
              }}
              onTileClick={(position) => {
                // Clear pending deletion when clicking on empty tiles
                if (selectedFurniture) {
                  const positionKey = getPositionKey(position);
                  const furnitureAtPosition = gameState.placedFurniture.get(positionKey);
                  setPreviewPosition(position);
                  setShowPlacementConfirm(true);
                  setCanPlaceItem(canPlaceFurniture(selectedFurniture, position, gameState.placedFurniture));
                } else {
                  // Allow clicking to deselect or interact even without selected furniture
                  setPreviewPosition(null);
                }
              }}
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
            className="h-[54px] bg-white text-foreground rounded-[10px] px-3 py-2 flex items-center gap-2"
          >
            <span className="flex items-center gap-1.5">
              <img src={charmIcon} alt="Charm" className="h-full w-auto max-h-[28px]" />
              <span className="text-sm menu-text">{gameState.currency}</span>
            </span>
            <span className="w-px h-[22px] bg-black/10 mx-1.5" />
            <span className="flex items-center gap-1.5">
              <img src={charmProIcon} alt="Charm Pro" className="h-full w-auto max-h-[28px]" />
              <span className="text-sm menu-text">{gameState.furniture.length}</span>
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
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-2.5">
            <button 
              onClick={() => setActiveSheet('inventory')}
              className="category-button"
            >
              <span className="block mt-1.5 text-xs menu-text">Inventory</span>
            </button>
            <div className="category-button">
              <span className="block mt-1.5 text-xs menu-text">Settings</span>
            </div>
            <div className="category-button">
              <span className="block mt-1.5 text-xs menu-text">Help</span>
            </div>
          </div>

          <button
            onClick={() => {
              setActiveSheet(null);
              navigate('/grid-2x2');
            }}
            className="category-button w-full"
          >
            <span className="block text-xs menu-text">Switch to 2×2×2 Room</span>
          </button>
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
          buildView === 'buy' ? (selectedCategory === 'furniture' ? 'Furniture' : 
                                 selectedCategory === 'rooms' ? 'Rooms' :
                                 selectedCategory === 'land' ? 'Lands' :
                                 selectedCategory === 'backdrop' ? 'Backdrop' : 'Buy New Furniture') : 
          buildView === 'categories' ? 'Buy New...' : 
          buildView === 'owned-categories' ? 'Setup My...' :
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
              className="category-button-large"
            >
              <img src={iconOwned} alt="Owned items" className="menu-category-icon mb-2" />
              <span className="block text-sm font-bungee menu-text">OWNED<br/>ITEM</span>
            </button>
            <button
              onClick={() => {
                setSlideDirection('forward');
                setBuildView('categories');
              }}
              className="category-button-large"
            >
              <img src={iconBuyNew} alt="Buy new" className="menu-category-icon mb-2" />
              <span className="block text-sm font-bungee menu-text">BUY<br/>NEW ITEM</span>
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
              className="category-button-large"
            >
              <img src={iconFurniture} alt="Furniture" className="menu-category-icon mb-2" />
              <span className="block text-sm font-bungee menu-text">FURNITURE</span>
            </button>
            <button
              onClick={() => {
                setSelectedCategory('rooms');
                setCurrentPage(0);
                setSlideDirection('forward');
                setBuildView('owned');
              }}
              className="category-button-large"
            >
              <img src={iconRoom} alt="Rooms" className="menu-category-icon mb-2" />
              <span className="block text-sm font-bungee menu-text">ROOMS</span>
            </button>
            <button
              onClick={() => {
                setSelectedCategory('land');
                setCurrentPage(0);
                setSlideDirection('forward');
                setBuildView('owned');
              }}
              className="category-button-large"
            >
              <img src={iconLand} alt="Land" className="menu-category-icon mb-2" />
              <span className="block text-sm font-bungee menu-text">LAND</span>
            </button>
            <button
              onClick={() => {
                setSelectedCategory('backdrop');
                setCurrentPage(0);
                setSlideDirection('forward');
                setBuildView('owned');
              }}
              className="category-button-large"
            >
              <img src={iconBackdrop} alt="Backdrop" className="menu-category-icon mb-2" />
              <span className="block text-sm font-bungee menu-text">BACKDROP</span>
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
              className="category-button-large"
            >
              <img src={iconFurniture} alt="Furniture" className="menu-category-icon mb-2" />
              <span className="block text-sm font-bungee menu-text">FURNITURE</span>
            </button>
            <button
              onClick={() => {
                setSelectedCategory('rooms');
                setCurrentPage(0);
                setSlideDirection('forward');
                setBuildView('buy');
              }}
              className="category-button-large"
            >
              <img src={iconRoom} alt="Rooms" className="menu-category-icon mb-2" />
              <span className="block text-sm font-bungee menu-text">ROOMS</span>
            </button>
            <button
              onClick={() => {
                setSelectedCategory('land');
                setCurrentPage(0);
                setSlideDirection('forward');
                setBuildView('buy');
              }}
              className="category-button-large"
            >
              <img src={iconLand} alt="Land" className="menu-category-icon mb-2" />
              <span className="block text-sm font-bungee menu-text">LAND</span>
            </button>
            <button
              onClick={() => {
                setSelectedCategory('backdrop');
                setCurrentPage(0);
                setSlideDirection('forward');
                setBuildView('buy');
              }}
              className="category-button-large"
            >
              <img src={iconBackdrop} alt="Backdrop" className="menu-category-icon mb-2" />
              <span className="block text-sm font-bungee menu-text">BACKDROP</span>
            </button>
          </div>
        ) : buildView === 'buy' ? (
          <div className="space-y-3 w-full">
            {/* Items Grid */}
            <div className="buy-grid">
              {paginatedItems.map((item) => {
                const canAfford = gameState.currency >= item.cost;
                const isSelected = selectedBuyItem?.id === item.id;
                // Check if item is already owned (check by base ID)
                const isOwned = gameState.furniture.some(owned => owned.id.startsWith(item.id));
                
                return (
                  <button
                    key={item.id}
                    onClick={() => setSelectedBuyItem(item)}
                    className={`buy-card cursor-pointer ${isOwned ? 'owned' : ''} ${isSelected ? 'selected' : ''}`}
                  >
                    <h3 className="buy-card-title">{item.name}</h3>
                    <div className="buy-card-image-container">
                      {selectedCategory === 'backdrop' ? (
                        <div 
                          className="buy-card-color-fill"
                          style={{ backgroundColor: item.color }}
                        />
                      ) : (
                        <img src={getMenuImage(item)} alt={item.name} className="buy-card-image" />
                      )}
                    </div>
                    <div className="buy-card-badge">
                      {isOwned ? (
                        <span className="buy-card-badge-cost">OWNED</span>
                      ) : (
                        <>
                          <Sparkles className="buy-card-badge-icon" />
                          <span className="buy-card-badge-cost">{item.cost}</span>
                        </>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 py-1">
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
            <div className="description-box">
              <p className="text-sm menu-text leading-relaxed">
                {selectedBuyItem ? selectedBuyItem.description : 'select an item'}
              </p>
            </div>

            {/* Buy Button */}
            <button
              onClick={() => {
                if (selectedBuyItem && gameState.currency >= selectedBuyItem.cost) {
                  // Check if item is already owned
                  const isOwned = gameState.furniture.some(owned => owned.id.startsWith(selectedBuyItem.id));
                  if (!isOwned) {
                    purchaseFurniture(selectedBuyItem, (newFurniture) => {
                      setPurchasedItem(newFurniture);
                      setShowPurchaseDialog(true);
                    });
                    setSelectedBuyItem(null);
                  }
                }
              }}
              className={`w-full h-10 ${
                selectedBuyItem && gameState.furniture.some(owned => owned.id.startsWith(selectedBuyItem.id))
                  ? 'btn-neutral'
                  : selectedBuyItem && 
                    gameState.currency >= selectedBuyItem.cost &&
                    !gameState.furniture.some(owned => owned.id.startsWith(selectedBuyItem.id))
                  ? 'btn-primary'
                  : 'btn-primary disabled'
              }`}
              disabled={
                !selectedBuyItem || 
                (selectedBuyItem && gameState.currency < selectedBuyItem.cost) ||
                (selectedBuyItem && gameState.furniture.some(owned => owned.id.startsWith(selectedBuyItem.id)))
              }
            >
              {!selectedBuyItem 
                ? 'SELECT AN ITEM'
                : gameState.furniture.some(owned => owned.id.startsWith(selectedBuyItem.id))
                  ? 'OWNED'
                : gameState.currency >= selectedBuyItem.cost
                  ? `BUY FOR ${selectedBuyItem.cost}`
                  : 'INSUFFICIENT FUNDS'}
            </button>
          </div>
        ) : (
          <div className="space-y-3 w-full">
            {/* Items Grid */}
            <div className="buy-grid">
              {(() => {
                // Get catalog items for selected category
                const categoryItems = selectedCategory ? getCatalogByCategory(selectedCategory) : [];
                
                // Get default items (always owned)
                const defaultRoom = getDefaultRoom();
                const defaultGround = getDefaultGround();
                const defaultBackdrop = getDefaultBackdrop();
                const defaultItems = [
                  ...(defaultRoom ? [defaultRoom] : []),
                  ...(defaultGround ? [defaultGround] : []),
                  ...(defaultBackdrop ? [defaultBackdrop] : [])
                ];
                
                // Combine inventory and placed furniture for owned view, filtered by category
                const placedFurnitureList = Array.from(gameState.placedFurniture.values())
                  .filter((item, index, self) => 
                    index === self.findIndex(f => f.id === item.id)
                  );
                // Get unique IDs of placed furniture
                const placedFurnitureIds = new Set(placedFurnitureList.map(item => item.id));
                // Filter out furniture that's already placed to avoid duplicates
                const unplacedFurniture = gameState.furniture.filter(item => !placedFurnitureIds.has(item.id));
                const allOwnedFurniture = [...defaultItems, ...unplacedFurniture, ...placedFurnitureList];
                
                // Filter by category
                const filteredOwned = selectedCategory 
                  ? allOwnedFurniture.filter(item => categoryItems.some(cat => item.id.startsWith(cat.id)))
                  : allOwnedFurniture;
                
                // Get catalog items for checking placement
                const backdropItems = getCatalogByCategory('backdrop');
                const roomItems = getCatalogByCategory('rooms');
                const landItems = getCatalogByCategory('land');
                
                return filteredOwned.slice(currentPage * ITEMS_PER_PAGE, (currentPage + 1) * ITEMS_PER_PAGE).map((item) => {
                  // Check if item is placed (for furniture)
                  const isFurniturePlaced = Array.from(gameState.placedFurniture.values()).some(placed => placed.id === item.id);
                  
                  // Check if item is a backdrop and if it's currently active
                  const isBackdrop = backdropItems.some(cat => item.id.startsWith(cat.id));
                  const isBackdropPlaced = isBackdrop && gameState.activeBackdropColor === item.color;
                  
                  // Check if item is a room and if it's currently active
                const isRoom = roomItems.some(cat => item.id.startsWith(cat.id));
                // Get the original catalog item to ensure we have the correct asset path
                const originalRoomItem = isRoom ? roomItems.find(cat => item.id.startsWith(cat.id)) : null;
                const roomAssetImage = originalRoomItem ? getAssetImage(originalRoomItem) : getAssetImage(item);
                const isRoomPlaced = isRoom && gameState.activeWallImage === roomAssetImage;
                  
                  // Check if item is land and if it's currently active
                const isLand = landItems.some(cat => item.id.startsWith(cat.id));
                // Get the original catalog item to ensure we have the correct asset path
                const originalLandItem = isLand ? landItems.find(cat => item.id.startsWith(cat.id)) : null;
                const landAssetImage = originalLandItem ? getAssetImage(originalLandItem) : getAssetImage(item);
                const isLandPlaced = isLand && gameState.activeGroundImage === landAssetImage;
                  
                  // Item is placed if it's furniture placed, backdrop placed, room placed, or land placed
                  const isPlaced = isFurniturePlaced || isBackdropPlaced || isRoomPlaced || isLandPlaced;
                  const isSelected = selectedFurniture?.id === item.id;
                  
                  return (
                    <button
                      key={item.id}
                      onClick={() => setSelectedFurniture(item)}
                      className={`buy-card cursor-pointer ${isPlaced ? 'owned' : ''} ${isSelected ? 'selected' : ''}`}
                    >
                      <h3 className="buy-card-title">{item.name}</h3>
                      <div className="buy-card-image-container">
                        {isBackdrop ? (
                          <div 
                            className="buy-card-color-fill"
                            style={{ backgroundColor: item.color }}
                          />
                        ) : (
                          <img src={getMenuImage(item)} alt={item.name} className="buy-card-image" />
                        )}
                      </div>
                      <div className={`buy-card-badge ${isPlaced ? '' : 'buy-card-badge-empty'}`}>
                        {isPlaced && (
                          <span className="buy-card-badge-cost">PLACED</span>
                        )}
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
                <div className="flex items-center justify-center gap-2 py-1">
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
            <div className="description-box">
              <p className="text-sm menu-text leading-relaxed font-roboto">
                {selectedFurniture ? selectedFurniture.description : 'select an item'}
              </p>
            </div>

            {/* Place/Remove Button */}
            <button
              onClick={() => {
                if (selectedFurniture) {
                  const isPlaced = Array.from(gameState.placedFurniture.entries()).find(([_, placed]) => placed.id === selectedFurniture.id);
                  
                  // Check if it's a backdrop or room that should take immediate effect
                  const backdropItems = getCatalogByCategory('backdrop');
                  const roomItems = getCatalogByCategory('rooms');
                  const isBackdrop = backdropItems.some(item => selectedFurniture.id.startsWith(item.id));
                  const isRoom = roomItems.some(item => selectedFurniture.id.startsWith(item.id));
                  
                  if (isPlaced) {
                    // Remove the furniture
                    const [posKey, placedItem] = isPlaced;
                    if (placedItem.position) {
                      removeFurniture(placedItem.position);
                      resetPlacementState();
                    }
                  } else {
                    // Apply immediate effect for backdrop, rooms, and land
                    const landItems = getCatalogByCategory('land');
                    const isLand = landItems.some(item => selectedFurniture.id.startsWith(item.id));
                    
                    if (isBackdrop) {
                      setActiveBackdropColor(selectedFurniture.color);
                      resetPlacementState();
                      setActiveSheet(null);
                      setBuildView('main');
                    } else if (isRoom) {
                      // Get the original catalog item to ensure we have the correct asset path
                      const originalRoomItem = roomItems.find(item => selectedFurniture.id.startsWith(item.id));
                      const roomAssetImage = originalRoomItem ? getAssetImage(originalRoomItem) : getAssetImage(selectedFurniture);
                      setActiveWallImage(roomAssetImage);
                      resetPlacementState();
                      setActiveSheet(null);
                      setBuildView('main');
                    } else if (isLand) {
                      // Get the original catalog item to ensure we have the correct asset path
                      const originalLandItem = landItems.find(item => selectedFurniture.id.startsWith(item.id));
                      const groundAssetImage = originalLandItem ? getAssetImage(originalLandItem) : getAssetImage(selectedFurniture);
                      setActiveGroundImage(groundAssetImage);
                      resetPlacementState();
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
              className={`w-full h-10 ${
                (() => {
                  if (!selectedFurniture) return 'btn-primary disabled';
                  
                  // Check if it's furniture that's placed
                  const isFurniturePlaced = Array.from(gameState.placedFurniture.values()).some(placed => placed.id === selectedFurniture.id);
                  
                  // Check if it's a backdrop and if it's currently active
                  const backdropItems = getCatalogByCategory('backdrop');
                  const isBackdrop = backdropItems.some(item => selectedFurniture.id.startsWith(item.id));
                  const isBackdropPlaced = isBackdrop && gameState.activeBackdropColor === selectedFurniture.color;
                  
                  // Check if it's a room and if it's currently active
                  const roomItems = getCatalogByCategory('rooms');
                  const isRoom = roomItems.some(item => selectedFurniture.id.startsWith(item.id));
                  const originalRoomItem = isRoom ? roomItems.find(item => selectedFurniture.id.startsWith(item.id)) : null;
                  const roomAssetImage = originalRoomItem ? getAssetImage(originalRoomItem) : getAssetImage(selectedFurniture);
                  const isRoomPlaced = isRoom && gameState.activeWallImage === roomAssetImage;
                  
                  // Check if it's land and if it's currently active
                  const landItems = getCatalogByCategory('land');
                  const isLand = landItems.some(item => selectedFurniture.id.startsWith(item.id));
                  const originalLandItem = isLand ? landItems.find(item => selectedFurniture.id.startsWith(item.id)) : null;
                  const landAssetImage = originalLandItem ? getAssetImage(originalLandItem) : getAssetImage(selectedFurniture);
                  const isLandPlaced = isLand && gameState.activeGroundImage === landAssetImage;
                  
                  // Item is placed if it's furniture placed, backdrop placed, room placed, or land placed
                  const isPlaced = isFurniturePlaced || isBackdropPlaced || isRoomPlaced || isLandPlaced;
                  
                  // Use neutral button for placed items (except furniture which shows REMOVE)
                  if (isPlaced && !isFurniturePlaced) {
                    return 'btn-neutral';
                  }
                  return 'btn-primary';
                })()
              }`}
            >
              {!selectedFurniture 
                ? 'SELECT AN ITEM' 
                : (() => {
                    // Check if it's furniture that's placed
                    const isFurniturePlaced = Array.from(gameState.placedFurniture.values()).some(placed => placed.id === selectedFurniture.id);
                    
                    // Check if it's a backdrop and if it's currently active
                    const backdropItems = getCatalogByCategory('backdrop');
                    const isBackdrop = backdropItems.some(item => selectedFurniture.id.startsWith(item.id));
                    const isBackdropPlaced = isBackdrop && gameState.activeBackdropColor === selectedFurniture.color;
                    
                    // Check if it's a room and if it's currently active
                    const roomItems = getCatalogByCategory('rooms');
                    const isRoom = roomItems.some(item => selectedFurniture.id.startsWith(item.id));
                    const originalRoomItem = isRoom ? roomItems.find(item => selectedFurniture.id.startsWith(item.id)) : null;
                    const roomAssetImage = originalRoomItem ? getAssetImage(originalRoomItem) : getAssetImage(selectedFurniture);
                    const isRoomPlaced = isRoom && gameState.activeWallImage === roomAssetImage;
                    
                    // Check if it's land and if it's currently active
                    const landItems = getCatalogByCategory('land');
                    const isLand = landItems.some(item => selectedFurniture.id.startsWith(item.id));
                    const originalLandItem = isLand ? landItems.find(item => selectedFurniture.id.startsWith(item.id)) : null;
                    const landAssetImage = originalLandItem ? getAssetImage(originalLandItem) : getAssetImage(selectedFurniture);
                    const isLandPlaced = isLand && gameState.activeGroundImage === landAssetImage;
                    
                    // Item is placed if it's furniture placed, backdrop placed, room placed, or land placed
                    const isPlaced = isFurniturePlaced || isBackdropPlaced || isRoomPlaced || isLandPlaced;
                    
                    if (isFurniturePlaced) {
                      return 'REMOVE';
                    } else if (isPlaced) {
                      return 'PLACED';
                    } else {
                      const isBackdrop = backdropItems.some(item => selectedFurniture.id.startsWith(item.id));
                      const isRoom = roomItems.some(item => selectedFurniture.id.startsWith(item.id));
                      return isBackdrop || isRoom ? 'APPLY' : 'PLACE ITEM';
                    }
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
        onClose={() => {
          setActiveSheet(null);
          setSelectedFoodIndex(0);
        }}
        title="Food"
      >
        {gameState.currentFoodLevel > 0 && gameState.currentFoodType ? (
          <div className="flex flex-col items-center gap-4">
            <div className="w-full flex items-center justify-center">
              <img 
                src={bowlMenu} 
                alt="Food Bowl" 
                className="w-full h-auto object-contain"
              />
            </div>
            <div className="buy-card w-full text-center">
              <h3 className="buy-card-title mb-2">{gameState.currentFoodType}</h3>
              <div className="text-4xl font-bold menu-text">
                {Math.round(gameState.currentFoodLevel)}%
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4">
            <div className="w-full flex items-center justify-center">
              <img 
                src={bowlMenu} 
                alt="Food Bowl" 
                className="w-full h-auto object-contain"
              />
            </div>
            <div className="buy-card w-full">
              <div className="flex items-center justify-center gap-4 mb-4">
                <button
                  onClick={() => {
                    setSelectedFoodIndex((prev) => 
                      prev === 0 ? foodOptions.length - 1 : prev - 1
                    );
                  }}
                  className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm border border-border/10 transition-colors"
                  aria-label="Previous food"
                >
                  <ChevronLeft className="w-5 h-5 menu-text" />
                </button>
                <div className="flex-1 text-center">
                  <h3 className="buy-card-title">{foodOptions[selectedFoodIndex]}</h3>
                </div>
                <button
                  onClick={() => {
                    setSelectedFoodIndex((prev) => 
                      prev === foodOptions.length - 1 ? 0 : prev + 1
                    );
                  }}
                  className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm border border-border/10 transition-colors"
                  aria-label="Next food"
                >
                  <ChevronRight className="w-5 h-5 menu-text" />
                </button>
              </div>
              <div className="buy-card-image-container mb-4">
                <img 
                  src="/placeholder.svg" 
                  alt={foodOptions[selectedFoodIndex]} 
                  className="buy-card-image"
                />
              </div>
            </div>
            <button
              onClick={() => {
                purchaseFood(foodOptions[selectedFoodIndex] as 'Kibble' | 'Wet Food' | 'Treats', foodCosts[selectedFoodIndex]);
              }}
              className={`w-full h-10 ${
                gameState.currency >= foodCosts[selectedFoodIndex]
                  ? 'btn-primary'
                  : 'btn-primary disabled'
              }`}
              disabled={gameState.currency < foodCosts[selectedFoodIndex]}
            >
              {gameState.currency >= foodCosts[selectedFoodIndex]
                ? `BUY FOR ${foodCosts[selectedFoodIndex]}`
                : 'INSUFFICIENT FUNDS'}
            </button>
          </div>
        )}
      </BottomSheet>

      <BottomSheet 
        isOpen={activeSheet === 'inventory'} 
        onClose={() => setActiveSheet(null)}
        title="Your Inventory"
      >
        {gameState.furniture.length > 0 ? (
          <div className="space-y-3 w-full">
            <div className="menu-grid">
              {gameState.furniture.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setSelectedFurniture(item);
                    setActiveSheet(null);
                  }}
                  className={`menu-card cursor-pointer ${selectedFurniture?.id === item.id ? 'selected' : ''}`}
                >
                  <div className="item-image-container">
                    <img src={getMenuImage(item)} alt={item.name} className="item-image" />
                  </div>
                  <h3 className="item-name">{item.name}</h3>
                  <div className="flex items-center justify-center gap-1 text-sm">
                    <Sparkles className="w-2 h-2 menu-text-primary" />
                    <span className="item-status">INVENTORY</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-center text-sm menu-text py-8">No furniture in inventory</p>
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
                  ? 'bg-[#575E76] text-white hover:bg-[#4a5066]' 
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed opacity-50'
              }`}
            >
              <Check className="w-6 h-6" strokeWidth={2.5} />
            </button>
          </div>
        </div>
      )}

      {/* Purchase Confirmation Dialog */}
      <BottomSheet 
        isOpen={showPurchaseDialog} 
        onClose={() => setShowPurchaseDialog(false)}
        title="Item Purchased!"
        centered={true}
      >
        <div className="space-y-3 w-full">
          {purchasedItem && (
            <>
              <div className="flex justify-center w-full">
                <div className="menu-card" style={{ maxWidth: 'calc(50% - 8px)' }}>
                  <div className="item-image-container">
                    {(() => {
                      const backdropItems = getCatalogByCategory('backdrop');
                      const isBackdrop = backdropItems.some(item => purchasedItem.id.startsWith(item.id));
                      return isBackdrop ? (
                        <div 
                          className="buy-card-color-fill"
                          style={{ backgroundColor: purchasedItem.color }}
                        />
                      ) : (
                        <img src={getMenuImage(purchasedItem)} alt={purchasedItem.name} className="item-image" />
                      );
                    })()}
                  </div>
                  <h3 className="item-name">{purchasedItem.name}</h3>
                </div>
              </div>
              <div className="description-box">
                <p className="text-sm menu-text leading-relaxed font-roboto">
                  {purchasedItem.description}
                </p>
              </div>
              <button
                onClick={() => {
                  // Check if it's a backdrop, room, or land
                  const backdropItems = getCatalogByCategory('backdrop');
                  const roomItems = getCatalogByCategory('rooms');
                  const landItems = getCatalogByCategory('land');
                  const isBackdrop = backdropItems.some(item => purchasedItem.id.startsWith(item.id));
                  const isRoom = roomItems.some(item => purchasedItem.id.startsWith(item.id));
                  const isLand = landItems.some(item => purchasedItem.id.startsWith(item.id));
                  
                  if (isBackdrop) {
                    setActiveBackdropColor(purchasedItem.color);
                    resetPlacementState();
                    setShowPurchaseDialog(false);
                    setActiveSheet(null);
                    setBuildView('main');
                    setPurchasedItem(null);
                  } else if (isRoom) {
                    // Get the original catalog item to ensure we have the correct asset path
                    const originalRoomItem = roomItems.find(item => purchasedItem.id.startsWith(item.id));
                    const roomAssetImage = originalRoomItem ? getAssetImage(originalRoomItem) : getAssetImage(purchasedItem);
                    setActiveWallImage(roomAssetImage);
                    resetPlacementState();
                    setShowPurchaseDialog(false);
                    setActiveSheet(null);
                    setBuildView('main');
                    setPurchasedItem(null);
                  } else if (isLand) {
                    // Get the original catalog item to ensure we have the correct asset path
                    const originalLandItem = landItems.find(item => purchasedItem.id.startsWith(item.id));
                    const groundAssetImage = originalLandItem ? getAssetImage(originalLandItem) : getAssetImage(purchasedItem);
                    setActiveGroundImage(groundAssetImage);
                    resetPlacementState();
                    setShowPurchaseDialog(false);
                    setActiveSheet(null);
                    setBuildView('main');
                    setPurchasedItem(null);
                  } else {
                    setSelectedFurniture(purchasedItem);
                    setShowPurchaseDialog(false);
                    setActiveSheet(null);
                    setBuildView('main');
                    setPurchasedItem(null);
                  }
                }}
                className="w-full h-10 btn-primary"
              >
                {(() => {
                  const backdropItems = getCatalogByCategory('backdrop');
                  const roomItems = getCatalogByCategory('rooms');
                  const landItems = getCatalogByCategory('land');
                  const isBackdrop = backdropItems.some(item => purchasedItem.id.startsWith(item.id));
                  const isRoom = roomItems.some(item => purchasedItem.id.startsWith(item.id));
                  const isLand = landItems.some(item => purchasedItem.id.startsWith(item.id));
                  return isBackdrop || isRoom || isLand ? 'APPLY NOW' : 'PLACE ITEM';
                })()}
              </button>
            </>
          )}
        </div>
      </BottomSheet>
    </div>
  );
};

export default Index;
