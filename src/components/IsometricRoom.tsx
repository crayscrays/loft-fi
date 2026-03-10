import { GridPosition, Furniture, Animal } from '@/types/game';
import { GRID_SIZE, canPlaceFurniture, getOccupiedPositions, getPositionKey as getGamePositionKey, resolveFurnitureBase } from '@/lib/gameLogic';
import { IsometricTile } from './IsometricTile';

interface IsometricRoomProps {
  placedFurniture: Map<string, Furniture>;
  animals: Animal[];
  selectedFurniture: Furniture | null;
  previewPosition: GridPosition | null;
  onTileHover: (position: GridPosition) => void;
  onRemoveFurniture?: (position: GridPosition) => void;
  onTileClick: (position: GridPosition) => void;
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

export function IsometricRoom({
  placedFurniture,
  animals,
  selectedFurniture,
  previewPosition,
  onTileHover,
  onRemoveFurniture,
  onTileClick,
}: IsometricRoomProps) {
  const origin = [380, 420];
  const rows = GRID_SIZE, cols = GRID_SIZE;
  
  const getPositionKey = (face: string | undefined, x: number, y: number, z: number) => 
    `${face || 'none'}-${x}-${y}-${z}`;

  // Check if furniture fits within grid bounds at the preview position
  const previewFitsInBounds = (): boolean => {
    if (!previewPosition || !selectedFurniture) return false;
    
    const { width, height, depth = 1 } = selectedFurniture.size;
    const furnitureBase = resolveFurnitureBase(selectedFurniture);
    
    // Check if furniture fits within grid bounds
    if (furnitureBase === 'wall-based') {
      // Wall-based furniture occupies a 3D cube space
      if (previewPosition.face === 'left') {
        // Left wall: width extends in z, height extends in y, depth extends in x
        if (previewPosition.z < 0 || previewPosition.z + width > GRID_SIZE ||
            previewPosition.y < 0 || previewPosition.y + height > GRID_SIZE ||
            depth > GRID_SIZE) {
          return false;
        }
      } else if (previewPosition.face === 'right') {
        // Right wall: width extends in x, height extends in y, depth extends in z
        if (previewPosition.x < 0 || previewPosition.x + width > GRID_SIZE ||
            previewPosition.y < 0 || previewPosition.y + height > GRID_SIZE ||
            depth > GRID_SIZE) {
          return false;
        }
      }
    } else if (previewPosition.face === 'floor') {
      // For floor items: width (x), height (z), depth (y - vertical)
      if (previewPosition.x < 0 || previewPosition.z < 0 || previewPosition.y < 0 ||
          previewPosition.x + width > GRID_SIZE || previewPosition.z + height > GRID_SIZE || previewPosition.y + depth > GRID_SIZE) {
        return false;
      }
    } else {
      // For floor-based wall items: width (horizontal), height (vertical), depth (into room)
      // Floor-based wall items must be placed at y=0 to occupy floor tiles
      if (previewPosition.y !== 0 || previewPosition.y + height > GRID_SIZE) {
        return false;
      }
      if (previewPosition.face === 'left') {
        // Left wall: width extends in z direction
        // For 1x1x1 items, allow placement at edges (z can be 0 to GRID_SIZE-1)
        if (previewPosition.z < 0 || previewPosition.z + width > GRID_SIZE) {
          return false;
        }
      }
      if (previewPosition.face === 'right') {
        // Right wall: width extends in x direction
        // For 1x1x1 items, allow placement at edges (x can be 0 to GRID_SIZE-1)
        if (previewPosition.x < 0 || previewPosition.x + width > GRID_SIZE) {
          return false;
        }
      }
    }
    
    // Double-check: verify all occupied positions are within bounds
    const occupiedPositions = getOccupiedPositions(selectedFurniture, previewPosition);
    const allWithinBounds = occupiedPositions.every(key => {
      const parts = key.split('-');
      if (parts.length !== 4) return false;
      const face = parts[0];
      const x = parseInt(parts[1]);
      const y = parseInt(parts[2]);
      const z = parseInt(parts[3]);
      
      if (face === 'floor') {
        return x >= 0 && x < GRID_SIZE && z >= 0 && z < GRID_SIZE && y >= 0 && y < GRID_SIZE;
      } else if (face === 'left' || face === 'right') {
        return y >= 0 && y < GRID_SIZE && 
               (face === 'left' ? (z >= 0 && z < GRID_SIZE) : (x >= 0 && x < GRID_SIZE));
      }
      return false;
    });
    
    return allWithinBounds;
  };

  const isPreviewPosition = (pos: GridPosition): boolean => {
    if (!previewPosition || !selectedFurniture) return false;
    
    // Only show preview if furniture fits within bounds
    if (!previewFitsInBounds()) return false;
    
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
    
    const furnitureBase = resolveFurnitureBase(selectedFurniture);
    if (furnitureBase === 'floor-based' && selectedFurniture.placementType === 'wall' && previewPosition.y === 0 && pos.face === 'floor') {
      // Floor-based wall items: show floor tiles they would occupy
      // Floor area must match width x height (e.g., 2x2 for a 2x2x2 wall item)
      const { width, height } = selectedFurniture.size;
      
      if (previewPosition.face === 'left') {
        // Left wall item occupies floor: width extends in z, height extends in x (into room)
        const zInRange = pos.z >= previewPosition.z && pos.z < previewPosition.z + width;
        const xInRange = pos.x >= 0 && pos.x < height;
        if (zInRange && xInRange) return true;
      } else if (previewPosition.face === 'right') {
        // Right wall item occupies floor: width extends in x, height extends in z (into room)
        const xInRange = pos.x >= previewPosition.x && pos.x < previewPosition.x + width;
        const zInRange = pos.z >= 0 && pos.z < height;
        if (xInRange && zInRange) return true;
      }
    }
    
    return false;
  };

  // Check if a position is part of the placement area and if it's valid
  const getPlacementTileInfo = (pos: GridPosition): { isPlacementTile: boolean; isPlacementValid: boolean } => {
    const posKey = getPositionKey(pos.face, pos.x, pos.y, pos.z);

    if (!previewPosition || !selectedFurniture) {
      return { isPlacementTile: false, isPlacementValid: false };
    }
    
    // Only show placement tiles if furniture fits within bounds
    if (!previewFitsInBounds()) {
      return { isPlacementTile: false, isPlacementValid: false };
    }
    
    const isPartOfPlacement = isPreviewPosition(pos);
    if (!isPartOfPlacement) {
      return { isPlacementTile: false, isPlacementValid: false };
    }
    
    // Check if this tile is occupied
    const isOccupied = placedFurniture.has(posKey);
    
    return { isPlacementTile: true, isPlacementValid: !isOccupied };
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

  const computeDimensions = (path: string) => {
    const points = path.split(' ').map(p => p.split(',').map(Number));
    const xs = points.map(p => p[0]);
    const ys = points.map(p => p[1]);
    return {
      width: Math.max(...xs) - Math.min(...xs),
      height: Math.max(...ys) - Math.min(...ys),
    };
  };

  const floorReferencePath = buildTilePath('U', 'V', { axis: 'W', value: 0 }, 0, 0);
  const { width: baseTileWidthPx, height: baseTileHeightPx } = computeDimensions(floorReferencePath);

  const getPreviewFurnitureForTile = (position: GridPosition) => {
    if (!selectedFurniture) return undefined;
    if (!isPreviewPosition(position)) return undefined;

    if (selectedFurniture.placementType === 'floor') {
      if (position.face !== 'floor') return undefined;
    } else if (selectedFurniture.placementType === 'wall') {
      if (position.face === 'floor') return undefined;
      // Optionally, ensure we only render on the wall face we're targeting
      if (previewPosition && position.face !== previewPosition.face) return undefined;
    }

    return selectedFurniture;
  };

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
        
        const placementInfo = getPlacementTileInfo(position);
        const isSelectableFace = !selectedFurniture || selectedFurniture.placementType === 'wall';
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
            previewFurniture={getPreviewFurnitureForTile(position)}
            onClick={isSelectableFace ? () => onTileClick(position) : () => {}}
            onHover={isSelectableFace ? () => onTileHover(position) : () => {}}
            onRemove={furniture && onRemoveFurniture ? () => onRemoveFurniture(position) : undefined}
            showGrid={Boolean(selectedFurniture?.placementType) && isSelectableFace}
            isPlacementTile={placementInfo.isPlacementTile}
            isPlacementValid={placementInfo.isPlacementValid}
            baseTileWidthPx={baseTileWidthPx}
            baseTileHeightPx={baseTileHeightPx}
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
        
        const placementInfo = getPlacementTileInfo(position);
        const isSelectableFace = !selectedFurniture || selectedFurniture.placementType === 'wall';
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
            previewFurniture={getPreviewFurnitureForTile(position)}
            onClick={isSelectableFace ? () => onTileClick(position) : () => {}}
            onHover={isSelectableFace ? () => onTileHover(position) : () => {}}
            onRemove={furniture && onRemoveFurniture ? () => onRemoveFurniture(position) : undefined}
            showGrid={Boolean(selectedFurniture?.placementType) && isSelectableFace}
            isPlacementTile={placementInfo.isPlacementTile}
            isPlacementValid={placementInfo.isPlacementValid}
            baseTileWidthPx={baseTileWidthPx}
            baseTileHeightPx={baseTileHeightPx}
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
        
        const placementInfo = getPlacementTileInfo(position);
        const isSelectableFace = !selectedFurniture || selectedFurniture.placementType === 'floor';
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
            previewFurniture={getPreviewFurnitureForTile(position)}
            onClick={isSelectableFace ? () => onTileClick(position) : () => {}}
            onHover={isSelectableFace ? () => onTileHover(position) : () => {}}
            onRemove={furniture && onRemoveFurniture ? () => onRemoveFurniture(position) : undefined}
            showGrid={Boolean(selectedFurniture?.placementType) && isSelectableFace}
            isPlacementTile={placementInfo.isPlacementTile}
            isPlacementValid={placementInfo.isPlacementValid}
            baseTileWidthPx={baseTileWidthPx}
            baseTileHeightPx={baseTileHeightPx}
          />
        );
      }
    }
    
    return tiles;
  };

  return (
    <div className="relative w-full h-full touch-none select-none bg-transparent">
      <svg 
        viewBox="0 0 760 820"
        className="absolute inset-0 w-full h-full"
        style={{ zIndex: 2 }}
        preserveAspectRatio="xMidYMid meet"
      >
        {/* Tiles with furniture and animals */}
        {renderTiles()}
      </svg>
    </div>
  );
}
