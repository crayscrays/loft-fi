import { GridPosition, Furniture, Animal } from '@/types/game';
import { GRID_SIZE } from '@/lib/gameLogic';
import { IsometricTile } from './IsometricTile';

interface IsometricRoomProps {
  placedFurniture: Map<string, Furniture>;
  animals: Animal[];
  selectedFurniture: Furniture | null;
  onTileClick: (position: GridPosition) => void;
}

export function IsometricRoom({ placedFurniture, animals, selectedFurniture, onTileClick }: IsometricRoomProps) {
  const W = 360, H = 420;
  const cx = 180, cy = 210;
  
  // Outer hexagon vertices (flat-topped)
  const outerHex = [
    [180, 20], [320, 100], [320, 240], [180, 320], [40, 240], [40, 100]
  ];
  
  // Scale toward center for inner hex (0.86)
  const scaleToward = (p: number[], scale: number) => [
    cx + (p[0] - cx) * scale,
    cy + (p[1] - cy) * scale
  ];
  
  const innerHex = outerHex.map(p => scaleToward(p, 0.86));
  const contentHex = innerHex.map(p => scaleToward(p, 0.92));
  
  // Corner point: 0.47 along segment from top to bottom
  const cornerT = 0.47;
  const corner = [
    contentHex[0][0] + (contentHex[3][0] - contentHex[0][0]) * cornerT,
    contentHex[0][1] + (contentHex[3][1] - contentHex[0][1]) * cornerT
  ];
  
  // Define three faces
  const leftWall = [contentHex[5], contentHex[0], corner, contentHex[4]];
  const rightWall = [contentHex[0], contentHex[1], contentHex[2], corner];
  const floor = [contentHex[4], corner, contentHex[2], contentHex[3]];
  
  const pathStr = (pts: number[][]) => 
    pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0]},${p[1]}`).join(' ') + ' Z';
  
  // Generate gridlines
  const generateLines = (angles: number[], spacing = 22, count = 20) => {
    const lines = [];
    for (const angle of angles) {
      for (let i = -count; i <= count; i++) {
        const offset = i * spacing;
        const x1 = -W, x2 = W * 2;
        lines.push(
          <line
            key={`${angle}-${i}`}
            x1={x1} y1={offset} x2={x2} y2={offset}
            transform={`rotate(${angle} ${cx} ${cy})`}
          />
        );
      }
    }
    return lines;
  };
  
  // Map 3x3x3 grid to face positions
  const getFacePosition = (pos: GridPosition, face: 'left' | 'right' | 'floor') => {
    let facePoints: number[][] = [];
    if (face === 'left') facePoints = leftWall;
    else if (face === 'right') facePoints = rightWall;
    else facePoints = floor;
    
    // Map x,z to 3x3 grid on face (y determines which layer)
    const gridX = pos.x / (GRID_SIZE - 1);
    const gridZ = pos.z / (GRID_SIZE - 1);
    
    // Interpolate position within the face quadrilateral
    const top = [
      facePoints[0][0] + (facePoints[1][0] - facePoints[0][0]) * gridX,
      facePoints[0][1] + (facePoints[1][1] - facePoints[0][1]) * gridX
    ];
    const bottom = [
      facePoints[3][0] + (facePoints[2][0] - facePoints[3][0]) * gridX,
      facePoints[3][1] + (facePoints[2][1] - facePoints[3][1]) * gridX
    ];
    
    return {
      x: top[0] + (bottom[0] - top[0]) * gridZ,
      y: top[1] + (bottom[1] - top[1]) * gridZ
    };
  };
  
  const renderTiles = () => {
    const tiles = [];
    
    for (let x = 0; x < GRID_SIZE; x++) {
      for (let y = 0; y < GRID_SIZE; y++) {
        for (let z = 0; z < GRID_SIZE; z++) {
          const position: GridPosition = { x, y, z };
          const posKey = `${x}-${y}-${z}`;
          const furniture = placedFurniture.get(posKey);
          const animal = animals.find(a => 
            a.position.x === x && a.position.y === y && a.position.z === z
          );
          
          // Determine which face based on y coordinate
          let face: 'left' | 'right' | 'floor' = 'floor';
          if (y === 0) face = 'floor';
          else if (x === 0) face = 'left';
          else face = 'right';
          
          const tilePos = getFacePosition(position, face);
          
          tiles.push(
            <IsometricTile
              key={posKey}
              position={position}
              furniture={furniture}
              animal={animal}
              x={tilePos.x}
              y={tilePos.y}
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
        viewBox={`0 0 ${W} ${H}`}
        className="w-full max-w-2xl h-auto"
        style={{ filter: 'drop-shadow(0 4px 16px rgba(0, 0, 0, 0.1))' }}
      >
        <defs>
          <clipPath id="leftWallClip">
            <path d={pathStr(leftWall)} />
          </clipPath>
          <clipPath id="rightWallClip">
            <path d={pathStr(rightWall)} />
          </clipPath>
          <clipPath id="floorClip">
            <path d={pathStr(floor)} />
          </clipPath>
        </defs>
        
        {/* Background */}
        <rect width={W} height={H} fill="#f5f5f6" />
        
        {/* Outer hexagon */}
        <path d={pathStr(outerHex)} fill="#2b2536" stroke="#241f2e" strokeWidth="2" />
        <path d={pathStr(innerHex)} fill="none" stroke="#463e57" strokeWidth="1.5" />
        
        {/* Left wall */}
        <path d={pathStr(leftWall)} fill="#E4B39E" stroke="#241f2e" strokeWidth="2" />
        <g clipPath="url(#leftWallClip)" stroke="#9C7C6C" strokeWidth="1" opacity="0.6" vectorEffect="non-scaling-stroke">
          {generateLines([0, -30])}
        </g>
        
        {/* Right wall */}
        <path d={pathStr(rightWall)} fill="#E4B39E" stroke="#241f2e" strokeWidth="2" />
        <g clipPath="url(#rightWallClip)" stroke="#9C7C6C" strokeWidth="1" opacity="0.6" vectorEffect="non-scaling-stroke">
          {generateLines([0, 30])}
        </g>
        
        {/* Floor */}
        <path d={pathStr(floor)} fill="#C98962" stroke="#241f2e" strokeWidth="2" />
        <g clipPath="url(#floorClip)" stroke="#9C7C6C" strokeWidth="1" opacity="0.6" vectorEffect="non-scaling-stroke">
          {generateLines([30, -30])}
        </g>
        
        {/* Vertical edge from top to corner */}
        <line 
          x1={contentHex[0][0]} y1={contentHex[0][1]}
          x2={corner[0]} y2={corner[1]}
          stroke="#241f2e" strokeWidth="2"
        />
        
        {/* Tiles with furniture and animals */}
        {renderTiles()}
      </svg>
    </div>
  );
}
