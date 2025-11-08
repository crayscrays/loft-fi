import { GridPosition, Furniture, Animal } from '@/types/game';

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
}

export function IsometricTile({ position, furniture, animal, tilePath, canPlace, isBasePosition, isPreview, previewFurniture, onClick, onHover, onRemove }: IsometricTileProps) {
  // Calculate center of tile for furniture/animal placement
  const points = tilePath.split(' ').map(p => p.split(',').map(Number));
  const cx = points.reduce((s, p) => s + p[0], 0) / points.length;
  const cy = points.reduce((s, p) => s + p[1], 0) / points.length;
  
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
    >
      {/* Hover overlay for placeable tiles */}
      {canPlace && (
        <polygon
          points={tilePath}
          fill="rgba(255,255,255,0.25)"
          opacity="0"
          className="group-hover:opacity-100 transition-[opacity] duration-150"
        />
      )}

      {/* Preview furniture - transparent */}
      {isPreview && previewFurniture && (
        <g className="pointer-events-none">
          <rect
            x={cx - (previewFurniture.size.width * 20)}
            y={cy - (previewFurniture.size.height * 15)}
            width={previewFurniture.size.width * 40}
            height={previewFurniture.size.height * 30}
            fill={previewFurniture.color}
            stroke={canPlace ? "hsl(var(--primary))" : "#ef4444"}
            strokeWidth="2"
            rx="4"
            opacity="0.5"
            style={{ filter: canPlace ? 'none' : 'brightness(1.2) sepia(1) hue-rotate(-50deg) saturate(2)' }}
          />
          <image
            href={previewFurniture.image}
            x={cx - (previewFurniture.size.width * 15)}
            y={cy - (previewFurniture.size.height * 12)}
            width={previewFurniture.size.width * 30}
            height={previewFurniture.size.height * 24}
            preserveAspectRatio="xMidYMid meet"
            opacity="0.5"
            style={{ filter: canPlace ? 'none' : 'brightness(1.2) sepia(1) hue-rotate(-50deg) saturate(2)' }}
            transform={previewFurniture.needsMirroring && position.face === 'left' ? `scale(-1, 1) translate(${-2 * cx}, 0)` : undefined}
          />
        </g>
      )}
      
      {/* Furniture - only render on base position for multi-tile furniture */}
      {furniture && isBasePosition && (
        <g className="animate-pop-in">
          <rect
            x={cx - (furniture.size.width * 20)}
            y={cy - (furniture.size.height * 15)}
            width={furniture.size.width * 40}
            height={furniture.size.height * 30}
            fill={furniture.color}
            stroke="hsl(var(--primary))"
            strokeWidth="2"
            rx="4"
          />
          <image
            href={furniture.image}
            x={cx - (furniture.size.width * 15)}
            y={cy - (furniture.size.height * 12)}
            width={furniture.size.width * 30}
            height={furniture.size.height * 24}
            preserveAspectRatio="xMidYMid meet"
            transform={furniture.needsMirroring && position.face === 'left' ? `scale(-1, 1) translate(${-2 * cx}, 0)` : undefined}
          />
          {/* Remove indicator on hover */}
          <text
            x={cx}
            y={cy + 5}
            textAnchor="middle"
            fontSize="20"
            fill="white"
            opacity="0"
            className="group-hover:opacity-100 transition-opacity pointer-events-none"
          >
            ×
          </text>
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
            stroke="hsl(var(--foreground))"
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
