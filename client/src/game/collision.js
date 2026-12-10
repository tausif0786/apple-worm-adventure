export const BOARD_SIZE = 8;

export function isOutOfBounds(pos, boardSize = BOARD_SIZE) {
  return (
    pos.row < 0 || pos.row >= boardSize || pos.col < 0 || pos.col >= boardSize
  );
}

export function isSameCell(a, b) {
  return Boolean(a && b && a.row === b.row && a.col === b.col);
}

export function hasCellMatch(list = [], target) {
  return list.some((item) => isSameCell(item, target));
}

export function canPushBlock({
  blockDestination,
  blocks = [],
  blockIndex,
  platforms = [],
  spikes = [],
  lockedGates = [],
  worm = [],
  apples = [],
  portal = null,
  boardSize = BOARD_SIZE,
}) {
  if (isOutOfBounds(blockDestination, boardSize)) return false;

  const hitsOtherBlock = blocks.some(
    (block, idx) => idx !== blockIndex && isSameCell(block, blockDestination),
  );
  if (hitsOtherBlock) return false;

  if (hasCellMatch(platforms, blockDestination)) return false;
  if (hasCellMatch(spikes, blockDestination)) return false;
  if (hasCellMatch(lockedGates, blockDestination)) return false;
  if (hasCellMatch(worm, blockDestination)) return false;
  if (hasCellMatch(apples, blockDestination)) return false;
  if (portal && isSameCell(portal, blockDestination)) return false;

  // Note: Pits are intentionally allowed so pushed blocks can drop into pits and form bridges!
  return true;
}

function isCellSolidSupport(
  row,
  col,
  { platforms = [], blocks = [], apples = [], lockedGates = [], worm = [] },
) {
  return (
    platforms.some((p) => p.row === row && p.col === col) ||
    blocks.some((b) => b.row === row && b.col === col) ||
    apples.some((a) => a.row === row && a.col === col) ||
    lockedGates.some((g) => g.row === row && g.col === col) ||
    worm.some((w) => w.row === row && w.col === col)
  );
}

export function applyGravity(
  worm,
  blocks = [],
  platforms = [],
  spikes = [],
  apples = [],
  pits = [],
  lockedGates = [],
  portal = null,
  boardSize = BOARD_SIZE,
) {
  if (!platforms || platforms.length === 0) {
    return { worm, blocks, falling: false, lost: false };
  }

  let falling = false;
  let lost = false;

  // 1. Stone Block Gravity (blocks fall down into pits or stack on platforms/other blocks)
  let nextBlocks = blocks.map((b) => ({ ...b }));
  const sortedBlockIndices = nextBlocks
    .map((_, idx) => idx)
    .sort((a, b) => nextBlocks[b].row - nextBlocks[a].row);

  for (const idx of sortedBlockIndices) {
    const blk = nextBlocks[idx];
    const belowRow = blk.row + 1;
    const otherBlocks = nextBlocks.filter((_, i) => i !== idx);

    const hasSupportBelow =
      belowRow >= boardSize ||
      isCellSolidSupport(belowRow, blk.col, {
        platforms,
        blocks: otherBlocks,
        apples,
        lockedGates,
        worm,
      }) ||
      (portal && portal.row === belowRow && portal.col === blk.col);

    if (!hasSupportBelow) {
      nextBlocks[idx] = { row: belowRow, col: blk.col };
      falling = true;
    }
  }

  // 2. Worm Body-Support Physics (at least 1 segment must rest on solid support)
  const wormSupported = worm.some((segment) => {
    const belowRow = segment.row + 1;
    return isCellSolidSupport(belowRow, segment.col, {
      platforms,
      blocks: nextBlocks,
      apples,
      lockedGates,
      worm: [],
    });
  });

  if (wormSupported) {
    return {
      worm,
      blocks: nextBlocks,
      falling,
      lost: false,
    };
  }

  // Unsupported worm falls 1 row per step
  if (worm.some((segment) => segment.row + 1 >= boardSize)) {
    return {
      worm,
      blocks: nextBlocks,
      falling: false,
      lost: true,
    };
  }

  const nextWorm = worm.map((segment) => ({
    ...segment,
    row: segment.row + 1,
  }));

  const hitsHazard = nextWorm.some(
    (segment) => hasCellMatch(spikes, segment) || hasCellMatch(pits, segment),
  );

  if (hitsHazard) {
    lost = true;
  }

  return {
    worm: nextWorm,
    blocks: nextBlocks,
    falling: !lost,
    lost,
  };
}
