import { GridPosition, Furniture, Animal } from '@/types/game';

interface IsometricTileProps {
  position: GridPosition;
  furniture?: Furniture;
  animal?: Animal;
  x: number;
  y: number;
  canPlace: boolean;
  onClick: () => void;
}

export function IsometricTile({ position, furniture, animal, x, y, canPlace, onClick }: IsometricTileProps) {
  return (
    <g className="cursor-pointer group" onClick={onClick}>
      {/* Hover effect for placeable tiles */}
      {canPlace && (
        <circle
          cx={x}
          cy={y}
          r="12"
          fill="hsl(var(--accent))"
          opacity="0"
          className="group-hover:opacity-40 transition-opacity"
        />
      )}
      
      {/* Furniture */}
      {furniture && (
        <g className="animate-pop-in">
          <circle
            cx={x}
            cy={y}
            r="15"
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
            cx={x}
            cy={y}
            r="12"
            fill={animal.color}
            stroke="hsl(var(--foreground))"
            strokeWidth="2"
          />
          {/* Animal eyes */}
          <circle cx={x - 4} cy={y - 2} r="2" fill="white" />
          <circle cx={x + 4} cy={y - 2} r="2" fill="white" />
        </g>
      )}
    </g>
  );
}
