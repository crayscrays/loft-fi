import { GridPosition, Furniture, Animal } from '@/types/game';
import { GRID_SIZE, canPlaceFurniture, getOccupiedPositions, getPositionKey as getGamePositionKey } from '@/lib/gameLogic';
import { IsometricTile } from './IsometricTile';

interface IsometricRoomProps {
  placedFurniture: Map<string, Furniture>;
  animals: Animal[];
  selectedFurniture: Furniture | null;
  previewPosition: GridPosition | null;
  onTileClick: (position: GridPosition) => void;
  onTileHover: (position: GridPosition) => void;
  onRemoveFurniture: (position: GridPosition) => void;
}

// Isometric basis vectors
const U = [100, 58];
const V = [-100, 58];
const W = [0, -116];

const add = (a: number[], b: number[]) => [a[0] + b[0], a[1] + b[1]];
const mul = (a: number[], k: number) => [a[0] * k, a[1] * k];

function iso(i: number, j: number, k: number, origin: number[]) {
  return add(add(add(origin, mul(U, i)), mul(V, j)), mul(W, k));
}

function inflate(points: number[][], d: number) {
  const cx = points.reduce((s, p) => s + p[0], 0) / points.length;
  const cy = points.reduce((s, p) => s + p[1], 0) / points.length;
  return points.map(([x, y]) => {
    const dx = x - cx, dy = y - cy;
    const L = Math.hypot(dx, dy) || 1;
    return [x + dx / L * d, y + dy / L * d];
  });
}

export function IsometricRoom({ placedFurniture, animals, selectedFurniture, previewPosition, onTileClick, onTileHover, onRemoveFurniture }: IsometricRoomProps) {
  const origin = [380, 420];
  const rows = GRID_SIZE, cols = GRID_SIZE;
  
  const getPositionKey = (face: string, x: number, y: number, z: number) => 
    `${face}-${x}-${y}-${z}`;

  const isPreviewPosition = (pos: GridPosition): boolean => {
    if (!previewPosition || !selectedFurniture) return false;
    
    // Get all positions that the furniture would occupy
    const occupiedKeys = getOccupiedPositions(selectedFurniture, previewPosition);
    const currentKey = getGamePositionKey(pos);
    
    if (occupiedKeys.includes(currentKey)) return true;
    
    // For floor items with wallHeight, also highlight the wall tiles they block
    if (selectedFurniture.placementType === 'floor' && selectedFurniture.wallHeight && selectedFurniture.wallHeight > 0) {
      const { width, height } = selectedFurniture.size;
      
      // Check if current position is on left wall and blocked by this floor item
      if (pos.face === 'left' && previewPosition.x === 0) {
        const zInRange = pos.z >= previewPosition.z && pos.z < previewPosition.z + height;
        const yInRange = pos.y < selectedFurniture.wallHeight;
        if (zInRange && yInRange) return true;
      }
      
      // Check if current position is on right wall and blocked by this floor item
      if (pos.face === 'right' && previewPosition.z === 0) {
        const xInRange = pos.x >= previewPosition.x && pos.x < previewPosition.x + width;
        const yInRange = pos.y < selectedFurniture.wallHeight;
        if (xInRange && yInRange) return true;
      }
    }
    
    return false;
  };
  
  // Check if this tile is the base position of the furniture
  const isBasePosition = (furniture: Furniture | undefined, currentPos: GridPosition): boolean => {
    if (!furniture || !furniture.position) return false;
    return furniture.position.x === currentPos.x && 
           furniture.position.y === currentPos.y && 
           furniture.position.z === currentPos.z &&
           furniture.position.face === currentPos.face;
  };
  
  // Helper to get corner of a tile on a face
  const faceCorner = (axis1: string, axis2: string, fixed: { axis: string, value: number }, r: number, c: number) => {
    const steps: Record<string, number[]> = { U, V, W };
    const base = mul(steps[fixed.axis], fixed.value);
    const a = mul(steps[axis1], c);
    const b = mul(steps[axis2], r);
    return add(add(origin, base), add(a, b));
  };
  
  // Build tile polygon points for a face
  const buildTilePath = (axis1: string, axis2: string, fixed: { axis: string, value: number }, r: number, c: number) => {
    const pts = [
      faceCorner(axis1, axis2, fixed, r, c),
      faceCorner(axis1, axis2, fixed, r, c + 1),
      faceCorner(axis1, axis2, fixed, r + 1, c + 1),
      faceCorner(axis1, axis2, fixed, r + 1, c)
    ];
    return pts.map(p => p.join(',')).join(' ');
  };
  
  // Build full face polygon for fill
  const facePoly = (axis1: string, axis2: string, fixed: { axis: string, value: number }) => {
    const pts = [
      faceCorner(axis1, axis2, fixed, 0, 0),
      faceCorner(axis1, axis2, fixed, 0, cols),
      faceCorner(axis1, axis2, fixed, rows, cols),
      faceCorner(axis1, axis2, fixed, rows, 0)
    ];
    return pts.map(p => p.join(',')).join(' ');
  };
  
  // Rim hexagon points
  const rimPoints = () => {
    const A = iso(0, 0, 3, origin);
    const B = iso(3, 0, 2, origin);
    const C = iso(3, 0, 0, origin);
    const D = iso(0, 0, -1, origin);
    const E = iso(0, 3, 0, origin);
    const F = iso(0, 3, 2, origin);
    return [A, B, C, D, E, F];
  };
  
  const outer = rimPoints();
  const inner = inflate(outer, -28);
  
  // Render tiles for each face
  const renderTiles = () => {
    const tiles: JSX.Element[] = [];
    
    // Left wall: x=0, varying z and y (full 3x3 grid)
    for (let y = 0; y < GRID_SIZE; y++) {
      for (let z = 0; z < GRID_SIZE; z++) {
        const position: GridPosition = { x: 0, y, z, face: 'left' };
        const posKey = getPositionKey('left', 0, y, z);
        const furniture = placedFurniture.get(posKey);
        const animal = furniture ? animals.find(a => a.furnitureId === furniture.id) : undefined;
        
        const tilePath = buildTilePath('V', 'W', { axis: 'U', value: 0 }, y, z);
        
        tiles.push(
          <IsometricTile
            key={posKey}
            position={position}
            furniture={furniture}
            animal={animal}
            tilePath={tilePath}
            canPlace={!!selectedFurniture && selectedFurniture.placementType === 'wall' && canPlaceFurniture(selectedFurniture, position, placedFurniture)}
            isBasePosition={isBasePosition(furniture, position)}
            isPreview={isPreviewPosition(position)}
            previewFurniture={isPreviewPosition(position) ? selectedFurniture : undefined}
            onClick={() => onTileClick(position)}
            onHover={() => onTileHover(position)}
            onRemove={furniture ? () => onRemoveFurniture(position) : undefined}
          />
        );
      }
    }
    
    // Right wall: z=0, varying x and y (full 3x3 grid)
    for (let y = 0; y < GRID_SIZE; y++) {
      for (let x = 0; x < GRID_SIZE; x++) {
        const position: GridPosition = { x, y, z: 0, face: 'right' };
        const posKey = getPositionKey('right', x, y, 0);
        const furniture = placedFurniture.get(posKey);
        const animal = furniture ? animals.find(a => a.furnitureId === furniture.id) : undefined;
        
        const tilePath = buildTilePath('U', 'W', { axis: 'V', value: 0 }, y, x);
        
        tiles.push(
          <IsometricTile
            key={posKey}
            position={position}
            furniture={furniture}
            animal={animal}
            tilePath={tilePath}
            canPlace={!!selectedFurniture && selectedFurniture.placementType === 'wall' && canPlaceFurniture(selectedFurniture, position, placedFurniture)}
            isBasePosition={isBasePosition(furniture, position)}
            isPreview={isPreviewPosition(position)}
            previewFurniture={isPreviewPosition(position) ? selectedFurniture : undefined}
            onClick={() => onTileClick(position)}
            onHover={() => onTileHover(position)}
            onRemove={furniture ? () => onRemoveFurniture(position) : undefined}
          />
        );
      }
    }
    
    // Floor: y=0, varying x and z (full 3x3 grid)
    for (let z = 0; z < GRID_SIZE; z++) {
      for (let x = 0; x < GRID_SIZE; x++) {
        const position: GridPosition = { x, y: 0, z, face: 'floor' };
        const posKey = getPositionKey('floor', x, 0, z);
        const furniture = placedFurniture.get(posKey);
        const animal = furniture ? animals.find(a => a.furnitureId === furniture.id) : undefined;
        
        const tilePath = buildTilePath('U', 'V', { axis: 'W', value: 0 }, z, x);
        
        tiles.push(
          <IsometricTile
            key={posKey}
            position={position}
            furniture={furniture}
            animal={animal}
            tilePath={tilePath}
            canPlace={!!selectedFurniture && selectedFurniture.placementType === 'floor' && canPlaceFurniture(selectedFurniture, position, placedFurniture)}
            isBasePosition={isBasePosition(furniture, position)}
            isPreview={isPreviewPosition(position)}
            previewFurniture={isPreviewPosition(position) ? selectedFurniture : undefined}
            onClick={() => onTileClick(position)}
            onHover={() => onTileHover(position)}
            onRemove={furniture ? () => onRemoveFurniture(position) : undefined}
          />
        );
      }
    }
    
    return tiles;
  };

  return (
    <div className="relative flex items-center justify-center min-h-[500px] touch-none select-none bg-[#FFCECE]">
      <div className="relative w-full max-w-2xl" style={{ aspectRatio: '760/820' }}>
        {/* Ground layer - positioned below */}
        <img 
          src="/ground.svg" 
          alt="Ground"
          className="absolute left-1/2 top-0 pointer-events-none"
          style={{
            width: '100%',
            height: 'auto',
            transform: 'translate(-50%, 65%) scale(1.7)',
            transformOrigin: '50% 0%',
            zIndex: 0
          }}
        />
        
        {/* Background layer */}
        <div 
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: 'url(/bg.svg)',
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'center',
            backgroundSize: '100% 100%',
            zIndex: 1
          }}
        />
        
        {/* Interactive cube */}
        <svg 
          viewBox="0 0 760 820"
          className="absolute inset-0 w-full h-full"
          style={{ zIndex: 2 }}
        >
          {/* Tiles with furniture and animals */}
          {renderTiles()}
        </svg>
      </div>
    </div>
  );
}
