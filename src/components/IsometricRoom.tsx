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
  const renderSurface = (surface: GridPosition['surface']) => {
    const tiles = [];
    for (let row = 0; row < GRID_SIZE; row++) {
      for (let col = 0; col < GRID_SIZE; col++) {
        const position: GridPosition = { surface, row, col };
        const posKey = `${surface}-${row}-${col}`;
        const furniture = placedFurniture.get(posKey);
        const animal = animals.find(a => 
          a.position.surface === surface && 
          a.position.row === row && 
          a.position.col === col
        );
        
        const { x, y } = getIsometricPosition(surface, row, col);
        
        tiles.push(
          <IsometricTile
            key={posKey}
            position={position}
            furniture={furniture}
            animal={animal}
            x={x}
            y={y}
            canPlace={!!selectedFurniture && !furniture}
            onClick={() => onTileClick(position)}
          />
        );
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
        {/* Render in order: back to front for proper layering */}
        {renderSurface('leftWall')}
        {renderSurface('rightWall')}
        {renderSurface('floor')}
      </svg>
    </div>
  );
}
