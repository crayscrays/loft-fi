import { GridPosition, Furniture, Animal } from '@/types/game';

interface IsometricTileProps {
  position: GridPosition;
  furniture?: Furniture;
  animal?: Animal;
  tilePath: string;
  canPlace: boolean;
  onClick: () => void;
}

export function IsometricTile({ position, furniture, animal, tilePath, canPlace, onClick }: IsometricTileProps) {
  // Calculate center of tile for furniture/animal placement
  const points = tilePath.split(' ').map(p => p.split(',').map(Number));
  const cx = points.reduce((s, p) => s + p[0], 0) / points.length;
  const cy = points.reduce((s, p) => s + p[1], 0) / points.length;
  
  return (
    <g className="cursor-pointer group" onClick={onClick}>
      {/* Hover overlay for placeable tiles */}
      {canPlace && (
        <polygon
          points={tilePath}
          fill="rgba(255,255,255,0.25)"
          opacity="0"
          className="group-hover:opacity-100 transition-[opacity] duration-150"
        />
      )}
      
      {/* Furniture */}
      {furniture && (
        <g className="animate-pop-in">
          <circle
            cx={cx}
            cy={cy}
            r="20"
            fill={furniture.color}
            stroke="hsl(var(--primary))"
            strokeWidth="2"
          />
        </g>
      )}
      
      {/* Animal */}
      {animal && (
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
