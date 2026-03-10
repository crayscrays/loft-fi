import { useEffect, useState } from 'react';
import { GridPosition, Furniture, Animal } from '@/types/game';
import { getAssetImage } from '@/lib/utils';

function useNaturalImageSize(src?: string) {
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);

  useEffect(() => {
    if (!src) {
      setSize(null);
      return;
    }

    let mounted = true;
    const img = new Image();
    img.onload = () => {
      if (mounted) {
        setSize({ width: img.naturalWidth, height: img.naturalHeight });
      }
    };
    img.onerror = () => {
      if (mounted) {
        setSize(null);
      }
    };
    img.src = src;

    return () => {
      mounted = false;
    };
  }, [src]);

  return size;
}

interface IsometricTileProps {
  position: GridPosition;
  furniture?: Furniture;
  animal?: Animal;
  tilePath: string;
  canPlace: boolean;
  isBasePosition: boolean;
  isPreview?: boolean;
  previewFurniture?: Furniture;
  onClick: () => void;
  onHover: () => void;
  onRemove?: () => void;
  showGrid?: boolean;
  isPlacementTile?: boolean;
  isPlacementValid?: boolean;
  baseTileWidthPx: number;
  baseTileHeightPx: number;
}

const TILE_BASE_WIDTH = 40;
const TILE_BASE_HEIGHT = 30;

export function IsometricTile({ position, furniture, animal, tilePath, canPlace, isBasePosition, isPreview, previewFurniture, onClick, onHover, onRemove, showGrid, isPlacementTile, isPlacementValid, baseTileWidthPx, baseTileHeightPx }: IsometricTileProps) {
  // Calculate center of tile for furniture/animal placement
  const points = tilePath.split(' ').map(p => p.split(',').map(Number));
  const cx = points.reduce((s, p) => s + p[0], 0) / points.length;
  const cy = points.reduce((s, p) => s + p[1], 0) / points.length;
  const xs = points.map(p => p[0]);
  const ys = points.map(p => p[1]);
  const tileWidthPx = Math.max(...xs) - Math.min(...xs);
  const tileHeightPx = Math.max(...ys) - Math.min(...ys);
  const tileBaseY = Math.max(...ys);

  const furnitureAssetSrc = furniture ? getAssetImage(furniture) : undefined;
  const furnitureImageSize = useNaturalImageSize(furnitureAssetSrc);

  const previewAssetSrc = previewFurniture ? getAssetImage(previewFurniture) : undefined;
  const previewImageSize = useNaturalImageSize(previewAssetSrc);
  
  const calculatePlacement = (
    naturalSize: { width: number; height: number } | null,
    tileWidthUnits: number,
    tileHeightUnits: number,
    face: GridPosition['face'],
    placementType: Furniture['placementType'] | undefined
  ) => {
    const width = baseTileWidthPx * tileWidthUnits;
    let height: number;

    if (naturalSize && naturalSize.width > 0 && naturalSize.height > 0) {
      const aspectRatio = naturalSize.height / naturalSize.width;
      height = width * aspectRatio;
    } else {
      height = baseTileHeightPx * tileHeightUnits;
    }

    let x = cx - width / 2;
    let y = tileBaseY - height;

    if (placementType === 'wall') {
      const tilePoints = tilePath.split(' ').map(p => p.split(',').map(Number));
      const xs = tilePoints.map(p => p[0]);
      const ys = tilePoints.map(p => p[1]);
      const leftEdge = Math.min(...xs);
      const rightEdge = Math.max(...xs);
      const topEdge = Math.min(...ys);

      y = topEdge;
      if (face === 'left') {
        x = leftEdge;
      } else if (face === 'right') {
        x = rightEdge - width;
      }
    }

    return { x, y, width, height };
  };

  const previewPlacement = previewFurniture
    ? calculatePlacement(
        previewImageSize,
        previewFurniture.size.width,
        previewFurniture.size.height,
        position.face,
        previewFurniture.placementType
      )
    : null;

  const furniturePlacement = furniture
    ? calculatePlacement(
        furnitureImageSize,
        furniture.size.width,
        furniture.size.height,
        position.face,
        furniture.placementType
      )
    : null;

  if(furniture?.id === "box") {
    console.log("box");
  }

  const getMirrorTransform = (placement: { x: number; width: number }) => {
    const centerX = placement.x + placement.width / 2;
    return `scale(-1, 1) translate(${-2 * centerX}, 0)`;
  };

  const handleClick = () => {
    if (furniture && onRemove) {
      onRemove();
    } else {
      onClick();
    }
  };
  
  return (
    <g 
      className="cursor-pointer group"
      onClick={handleClick}
      onMouseEnter={onHover}
    >
      {/* Grid overlay when placing furniture */}
      {showGrid && (
        <polygon
          points={tilePath}
          fill="none"
          stroke="rgba(89, 94, 118, 0.3)"
          strokeWidth="1"
        />
      )}
      
      {/* Placement tile highlighting - green for valid, red for invalid */}
      {isPlacementTile && (
        <polygon
          points={tilePath}
          fill={isPlacementValid ? "rgba(34, 197, 94, 0.3)" : "rgba(239, 68, 68, 0.3)"}
          stroke={isPlacementValid ? "rgba(34, 197, 94, 0.6)" : "rgba(239, 68, 68, 0.6)"}
          strokeWidth="2"
        />
      )}
      
      {/* Hover overlay for placeable tiles */}
      {canPlace && !isPlacementTile && (
        <polygon
          points={tilePath}
          fill="rgba(255,255,255,0.25)"
          opacity="0"
          className="group-hover:opacity-100 transition-[opacity] duration-150"
        />
      )}

      {/* Preview furniture - transparent */}
      {isPreview && previewFurniture && previewPlacement && (
        <g className="pointer-events-none">
          <image
            href={previewAssetSrc}
            x={previewPlacement.x}
            y={previewPlacement.y}
            width={previewPlacement.width}
            height={previewPlacement.height}
            preserveAspectRatio="none"
            opacity="0.5"
            style={{ filter: canPlace ? 'none' : 'brightness(1.2) sepia(1) hue-rotate(-50deg) saturate(2)' }}
            transform={previewFurniture.needsMirroring && position.face === 'left' ? getMirrorTransform(previewPlacement) : undefined}
          />
        </g>
      )}
      
      {/* Furniture - only render on base position for multi-tile furniture */}
      {furniture && isBasePosition && furniturePlacement && (
        <g className="animate-pop-in">
          <image
            href={furnitureAssetSrc}
            x={furniturePlacement.x}
            y={furniturePlacement.y}
            width={furniturePlacement.width}
            height={furniturePlacement.height}
            preserveAspectRatio="none"
            transform={furniture.needsMirroring && position.face === 'left' ? getMirrorTransform(furniturePlacement) : undefined}
          />
          {/* No removal indicator shown during placement phase */}
        </g>
      )}
      
      {/* Animal */}
      {animal && isBasePosition && (
        <g className="animate-float">
          <circle
            cx={cx}
            cy={cy}
            r="15"
            fill={animal.color}
            stroke="#1f1f2e"
            strokeWidth="2"
          />
          {/* Animal eyes */}
          <circle cx={cx - 5} cy={cy - 3} r="2.5" fill="white" />
          <circle cx={cx + 5} cy={cy - 3} r="2.5" fill="white" />
        </g>
      )}
    </g>
  );
}
