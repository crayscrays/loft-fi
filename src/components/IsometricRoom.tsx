import { GridPosition, Furniture, Animal } from '@/types/game';
import { getIsometricPosition, GRID_SIZE } from '@/lib/gameLogic';
import { IsometricTile } from './IsometricTile';

interface IsometricRoomProps {
  placedFurniture: Map<string, Furniture>;
  animals: Animal[];
  selectedFurniture: Furniture | null;
  onTileClick: (position: GridPosition) => void;
}

export function IsometricRoom({ placedFurniture, animals, selectedFurniture, onTileClick }: IsometricRoomProps) {
  const renderCube = () => {
    const tiles = [];
    
    // Render back to front for proper layering
    for (let y = GRID_SIZE - 1; y >= 0; y--) {
      for (let z = 0; z < GRID_SIZE; z++) {
        for (let x = 0; x < GRID_SIZE; x++) {
          const position: GridPosition = { x, y, z };
          const posKey = `${x}-${y}-${z}`;
          const furniture = placedFurniture.get(posKey);
          const animal = animals.find(a => 
            a.position.x === x && 
            a.position.y === y && 
            a.position.z === z
          );
          
          const { x: isoX, y: isoY } = getIsometricPosition(x, y, z);
          
          tiles.push(
            <IsometricTile
              key={posKey}
              position={position}
              furniture={furniture}
              animal={animal}
              x={isoX}
              y={isoY}
              canPlace={!!selectedFurniture && !furniture}
              onClick={() => onTileClick(position)}
            />
          );
        }
      }
    }
    return tiles;
  };

  return (
    <div className="relative flex items-center justify-center min-h-[500px] touch-none select-none">
      <svg 
        viewBox="-200 -200 400 400" 
        className="w-full max-w-2xl h-auto"
        style={{ filter: 'drop-shadow(0 4px 16px rgba(0, 0, 0, 0.1))' }}
      >
        {renderCube()}
      </svg>
    </div>
  );
}
