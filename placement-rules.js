// Kapocsváros alfa 19 – conservative placement-rule validator.
// Coordinates are integer grid cells. No tile-edge/tree geometry is inferred here.
const ORTHOGONAL = [[0,-1],[1,0],[0,1],[-1,0]];
const DIAGONAL = [[-1,-1],[1,-1],[1,1],[-1,1]];

function assert(ok, message) {
  if (!ok) throw new Error(message);
}
function key(cell) { return `${cell.x},${cell.y}`; }
function validCell(cell) {
  return cell && Number.isInteger(cell.x) && Number.isInteger(cell.y);
}
function neighbors(cell, offsets) {
  return offsets.map(([dx,dy]) => ({x:cell.x+dx,y:cell.y+dy}));
}
function occupiedSet(board) {
  return new Set(board.map(t => key(t.cell)));
}
function tileAt(board, cell) {
  return board.find(t => t.cell.x === cell.x && t.cell.y === cell.y);
}
function orthogonalContacts(cell, board) {
  return neighbors(cell, ORTHOGONAL).map(c => tileAt(board,c)).filter(Boolean);
}
function diagonalContacts(cell, board) {
  return neighbors(cell, DIAGONAL).map(c => tileAt(board,c)).filter(Boolean);
}

/**
 * Normal new placement:
 * - target cell must be empty;
 * - at least one orthogonal tile neighbor is required (for cone locations,
 *   see the game flow's separate cone-placement validation).
 * This is a technical adjacency helper, not a complete tile-edge matching rule.
 */
export function validateOrdinaryPlacement(cell, board) {
  assert(validCell(cell), 'Érvénytelen mezőkoordináta.');
  assert(!occupiedSet(board).has(key(cell)), 'A mező már foglalt.');
  const orth = orthogonalContacts(cell, board);
  assert(orth.length > 0, 'Az új lapkának legalább egy él-szomszédos lapkához kell kapcsolódnia.');
  return { valid: true, orthogonalContacts: orth.map(t => t.id) };
}

/**
 * Mayor's mismatch placement, based on the transcribed rule:
 * the new location must touch at least one existing location diagonally,
 * while having no orthogonal contact with any existing location.
 * This intentionally treats "csak átlósan érintkezzen" as diagonal-only
 * contact for the chosen anchor tile. Rulebook/photo confirmation may refine it.
 */
export function validateMayorMismatchPlacement(cell, board) {
  assert(validCell(cell), 'Érvénytelen mezőkoordináta.');
  assert(!occupiedSet(board).has(key(cell)), 'A mező már foglalt.');
  const orth = orthogonalContacts(cell, board);
  const diag = diagonalContacts(cell, board);
  assert(orth.length === 0, 'Eltérő tippnél a polgármester által választott mező nem érintkezhet éllel meglévő lapkával.');
  assert(diag.length > 0, 'Eltérő tippnél legalább egy meglévő lapkával átlósan kell érintkeznie.');
  return { valid: true, diagonalContacts: diag.map(t => t.id) };
}

/**
 * A colored-side bonus tile blocks orthogonally adjacent new location tiles.
 * The bonus tile itself is kept in board with kind='bonus' and coloredSide=true.
 */
export function validateBonusAdjacency(cell, board) {
  assert(validCell(cell), 'Érvénytelen mezőkoordináta.');
  const blocking = orthogonalContacts(cell, board).filter(
    t => t.kind === 'bonus' && t.coloredSide === true
  );
  assert(blocking.length === 0, 'Színes oldalával felfelé lévő bónuszlapka mellé él-szomszédosan nem tehető új helyszínlapka.');
  return { valid: true };
}

export function validateNewLocationPlacement(cell, board, { mode = 'ordinary' } = {}) {
  if (mode === 'mayor_mismatch') {
    validateMayorMismatchPlacement(cell, board);
  } else if (mode === 'ordinary') {
    validateOrdinaryPlacement(cell, board);
  } else {
    throw new Error('Ismeretlen elhelyezési mód.');
  }
  validateBonusAdjacency(cell, board);
  return { valid: true, mode };
}

export function inspectContacts(cell, board) {
  return {
    orthogonal: orthogonalContacts(cell, board).map(t => t.id),
    diagonal: diagonalContacts(cell, board).map(t => t.id)
  };
}
