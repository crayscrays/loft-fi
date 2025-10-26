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
  const tileWidth = 60;
  const tileHeight = 30;
  
  // Draw cube face (top face of each voxel)
  const getTilePath = () => {
    return `M ${x} ${y} 
            L ${x + tileWidth/2} ${y + tileHeight/2} 
            L ${x} ${y + tileHeight} 
            L ${x - tileWidth/2} ${y + tileHeight/2} Z`;
  };

  const getFillColor = () => {
    // Vary color slightly by depth for visual interest
    const depth = position.x + position.z;
    const brightness = 100 - (depth * 5);
    return `hsl(var(--room-floor) / ${brightness}%)`;
  };

  return (
    <g className="cursor-pointer group" onClick={onClick}>
      {/* Tile base */}
      <path
        d={getTilePath()}
        fill={getFillColor()}
        stroke="hsl(var(--tile-border))"
        strokeWidth="1"
        className={`transition-all ${canPlace ? 'opacity-100' : 'opacity-90'} ${canPlace ? 'group-hover:brightness-110' : ''}`}
      />
      
      {/* Hover effect for placeable tiles */}
      {canPlace && (
        <path
          d={getTilePath()}
          fill="hsl(var(--accent))"
          opacity="0"
          className="group-hover:opacity-30 transition-opacity"
        />
      )}
      
      {/* Furniture */}
      {furniture && (
        <g className="animate-pop-in">
          <circle
            cx={x}
            cy={y + tileHeight/2}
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
            cy={y + tileHeight/2}
            r="12"
            fill={animal.color}
            stroke="hsl(var(--foreground))"
            strokeWidth="2"
          />
          {/* Animal eyes */}
          <circle cx={x - 4} cy={y + tileHeight/2 - 2} r="2" fill="white" />
          <circle cx={x + 4} cy={y + tileHeight/2 - 2} r="2" fill="white" />
        </g>
      )}
    </g>
  );
}
