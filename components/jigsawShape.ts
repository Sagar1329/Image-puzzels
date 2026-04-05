export function createPuzzlePath(size: number, top: number, right: number, bottom: number, left: number): string {
  const d = size * 0.22; // depth of the tab / tab protrusion length

  // TOP EDGE: goes from (0,0) to (size,0)
  let path = `M 0 0`;
  if (top === 0) {
    path += ` L ${size} 0`;
  } else {
    let t = -top; // tab goes UP (negative Y) if top == 1
    path += ` L ${size * 0.35} 0 C ${size * 0.35} ${t * d * 0.5}, ${size * 0.15} ${t * d}, ${size * 0.5} ${t * d} C ${size * 0.85} ${t * d}, ${size * 0.65} ${t * d * 0.5}, ${size * 0.65} 0 L ${size} 0`;
  }

  // RIGHT EDGE: goes from (size,0) to (size,size)
  if (right === 0) {
    path += ` L ${size} ${size}`;
  } else {
    let t = right; // tab goes RIGHT (positive X) if right == 1
    path += ` L ${size} ${size * 0.35} C ${size + t * d * 0.5} ${size * 0.35}, ${size + t * d} ${size * 0.15}, ${size + t * d} ${size * 0.5} C ${size + t * d} ${size * 0.85}, ${size + t * d * 0.5} ${size * 0.65}, ${size} ${size * 0.65} L ${size} ${size}`;
  }

  // BOTTOM EDGE: goes from (size,size) to (0,size)
  if (bottom === 0) {
    path += ` L 0 ${size}`;
  } else {
    let t = bottom; // tab goes DOWN (positive Y) if bottom == 1
    path += ` L ${size * 0.65} ${size} C ${size * 0.65} ${size + t * d * 0.5}, ${size * 0.85} ${size + t * d}, ${size * 0.5} ${size + t * d} C ${size * 0.15} ${size + t * d}, ${size * 0.35} ${size + t * d * 0.5}, ${size * 0.35} ${size} L 0 ${size}`;
  }

  // LEFT EDGE: goes from (0,size) to (0,0)
  if (left === 0) {
    path += ` L 0 0`;
  } else {
    let t = -left; // tab goes LEFT (negative X) if left == 1
    path += ` L 0 ${size * 0.65} C ${t * d * 0.5} ${size * 0.65}, ${t * d} ${size * 0.85}, ${t * d} ${size * 0.5} C ${t * d} ${size * 0.15}, ${t * d * 0.5} ${size * 0.35}, 0 ${size * 0.35} L 0 0`;
  }

  return path + ' Z';
}

export function generatePieceShapes(gridSize: number) {
  // Create arrays mapping top/bottom and left/right connections
  // 1 = tab out, -1 = tab in. Opposite piece must match.
  const shapes: any[] = [];

  const horizontalTabs: number[][] = [];
  const verticalTabs: number[][] = [];

  // random connections: horizontal borders
  for (let r = 0; r < gridSize; r++) {
    const row = [];
    for (let c = 0; c < gridSize - 1; c++) {
      row.push(Math.random() > 0.5 ? 1 : -1);
    }
    horizontalTabs.push(row);
  }

  // random connections: vertical borders
  for (let r = 0; r < gridSize - 1; r++) {
    const row = [];
    for (let c = 0; c < gridSize; c++) {
      row.push(Math.random() > 0.5 ? 1 : -1);
    }
    verticalTabs.push(row);
  }

  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      const top = r === 0 ? 0 : -verticalTabs[r - 1][c];
      const bottom = r === gridSize - 1 ? 0 : verticalTabs[r][c];
      const left = c === 0 ? 0 : -horizontalTabs[r][c - 1];
      const right = c === gridSize - 1 ? 0 : horizontalTabs[r][c];
      
      shapes.push({ top, right, bottom, left });
    }
  }

  return shapes;
}
