const GRID_SIZE = 8;

const DIRS = {
  up: { dr: -1, dc: 0 },
  down: { dr: 1, dc: 0 },
  left: { dr: 0, dc: -1 },
  right: { dr: 0, dc: 1 },
};

const cloneList = (list = []) => list.map((item) => ({ ...item }));

const samePos = (a, b) => Boolean(a && b && a.row === b.row && a.col === b.col);

const hasPos = (list = [], row, col) =>
  list.some((item) => item.row === row && item.col === col);

const inGrid = (row, col) =>
  row >= 0 && row < GRID_SIZE && col >= 0 && col < GRID_SIZE;

// Allows snake to slither freely past platform edges into open space
const inPlayArea = (row, col) =>
  row >= -3 && row < GRID_SIZE + 2 && col >= -8 && col < GRID_SIZE + 8;

function hasWormSupport(worm, state) {
  return worm.some((seg) => {
    const belowRow = seg.row + 1;
    const col = seg.col;
    if (belowRow < 0 || belowRow >= GRID_SIZE) return false;
    return (
      hasPos(state.platforms, belowRow, col) ||
      hasPos(state.blocks, belowRow, col) ||
      hasPos(state.breakableBlocks, belowRow, col) ||
      hasPos(state.apples, belowRow, col) ||
      samePos(state.portal, { row: belowRow, col })
    );
  });
}

function settleBlocks(blocks, state, worm) {
  const settled = cloneList(blocks);
  let moved = true;
  while (moved) {
    moved = false;
    for (let i = settled.length - 1; i >= 0; i -= 1) {
      const b = settled[i];
      const nextRow = b.row + 1;
      if (nextRow >= GRID_SIZE + 2) {
        settled.splice(i, 1);
        moved = true;
        continue;
      }
      const blockedBelow =
        hasPos(state.platforms, nextRow, b.col) ||
        hasPos(state.breakableBlocks, nextRow, b.col) ||
        hasPos(settled, nextRow, b.col) ||
        hasPos(worm, nextRow, b.col) ||
        hasPos(state.apples, nextRow, b.col) ||
        samePos(state.portal, { row: nextRow, col: b.col });

      if (!blockedBelow) {
        b.row = nextRow;
        moved = true;
      }
    }
  }
  return settled;
}

function isObjectiveMet(state, worm) {
  if (state.collected < state.targetAppleCount) return false;
  if (state.lockedGates.length > 0) return false;
  if (state.rescueTarget) return false;
  if (state.objective === "length") {
    const minLen = state.targetLength || 4;
    if (worm.length < minLen) return false;
  }
  return true;
}

function computeHintPath(state) {
  const startKey = `${state.worm[0].row},${state.worm[0].col},${state.collected},${state.lockedGates.length},${state.rescueTarget ? 1 : 0}`;
  const queue = [
    {
      worm: cloneList(state.worm),
      apples: cloneList(state.apples),
      collected: state.collected,
      lockedGates: cloneList(state.lockedGates),
      keyItem: state.keyItem ? { ...state.keyItem } : null,
      rescueTarget: state.rescueTarget ? { ...state.rescueTarget } : null,
      path: [],
    },
  ];
  const visited = new Set([startKey]);
  let iterations = 0;

  while (queue.length > 0 && iterations < 900) {
    iterations += 1;
    const curr = queue.shift();
    const head = curr.worm[0];

    if (
      samePos(head, state.portal) &&
      curr.collected >= state.targetAppleCount &&
      curr.lockedGates.length === 0 &&
      !curr.rescueTarget
    ) {
      return curr.path;
    }

    for (const [dirName, delta] of Object.entries(DIRS)) {
      const nr = head.row + delta.dr;
      const nc = head.col + delta.dc;
      if (!inGrid(nr, nc)) continue;
      if (
        hasPos(state.platforms, nr, nc) ||
        hasPos(state.breakableBlocks, nr, nc) ||
        hasPos(state.blocks, nr, nc) ||
        hasPos(state.spikes, nr, nc) ||
        hasPos(curr.lockedGates, nr, nc)
      ) {
        continue;
      }

      const appleIdx = curr.apples.findIndex(
        (a) => a.row === nr && a.col === nc,
      );
      const willGrow = appleIdx !== -1;
      const bodyToCheck = willGrow ? curr.worm : curr.worm.slice(0, -1);
      if (hasPos(bodyToCheck, nr, nc)) continue;

      let nextWorm = [{ row: nr, col: nc }, ...bodyToCheck];
      const nextApples = cloneList(curr.apples);
      let nextCollected = curr.collected;
      if (willGrow) {
        nextApples.splice(appleIdx, 1);
        nextCollected += 1;
      }

      let nextKey = curr.keyItem ? { ...curr.keyItem } : null;
      let nextGates = cloneList(curr.lockedGates);
      if (nextKey && samePos({ row: nr, col: nc }, nextKey)) {
        nextKey = null;
        nextGates = [];
      }

      let nextRescue = curr.rescueTarget ? { ...curr.rescueTarget } : null;
      if (nextRescue && samePos({ row: nr, col: nc }, nextRescue)) {
        nextRescue = null;
      }

      let fellOut = false;
      while (
        !samePos(nextWorm[0], state.portal) &&
        !hasWormSupport(nextWorm, {
          platforms: state.platforms,
          blocks: state.blocks,
          breakableBlocks: state.breakableBlocks,
          apples: nextApples,
          portal: state.portal,
        })
      ) {
        nextWorm = nextWorm.map((s) => ({ row: s.row + 1, col: s.col }));
        if (nextWorm.some((s) => s.row >= GRID_SIZE)) {
          fellOut = true;
          break;
        }
        if (nextWorm.some((s) => hasPos(state.spikes, s.row, s.col))) {
          fellOut = true;
          break;
        }
      }
      if (fellOut) continue;

      const nextPath = [...curr.path, { row: nr, col: nc, direction: dirName }];
      const visitKey = `${nextWorm[0].row},${nextWorm[0].col},${nextCollected},${nextGates.length},${nextRescue ? 1 : 0}`;
      if (!visited.has(visitKey)) {
        visited.add(visitKey);
        queue.push({
          worm: nextWorm,
          apples: nextApples,
          collected: nextCollected,
          lockedGates: nextGates,
          keyItem: nextKey,
          rescueTarget: nextRescue,
          path: nextPath,
        });
      }
    }
  }
  return [];
}

const createCheckpointSnapshot = (state) => ({
  worm: cloneList(state.worm),
  direction: state.direction,
  apples: cloneList(state.apples),
  blocks: cloneList(state.blocks),
  breakableBlocks: cloneList(state.breakableBlocks),
  spikes: cloneList(state.spikes),
  lockedGates: cloneList(state.lockedGates),
  keyItem: state.keyItem ? { ...state.keyItem } : null,
  rescueTarget: state.rescueTarget ? { ...state.rescueTarget } : null,
  collected: state.collected,
  moves: state.moves,
  score: state.score,
});

export function createInitialGameState(levelConfig) {
  const initialWorm = cloneList(
    levelConfig.worm || [
      { row: 6, col: 3 },
      { row: 6, col: 2 },
      { row: 6, col: 1 },
    ],
  );
  const apples = cloneList(levelConfig.apples || []).map((a) => ({
    ...a,
    type: a.type || "normal",
  }));

  const baseState = {
    levelConfig,
    worm: initialWorm,
    direction: levelConfig.direction || "right",
    platforms: cloneList(levelConfig.platforms || []),
    blocks: cloneList(levelConfig.blocks || []),
    breakableBlocks: cloneList(levelConfig.breakableBlocks || []),
    iceTiles: cloneList(levelConfig.iceTiles || []),
    teleporters: cloneList(levelConfig.teleporters || []),
    spikes: cloneList(levelConfig.spikes || []),
    pits: cloneList(levelConfig.pits || []),
    lockedGates: cloneList(levelConfig.lockedGates || []),
    keyItem: levelConfig.keyItem ? { ...levelConfig.keyItem } : null,
    rescueTarget: levelConfig.rescueTarget
      ? { ...levelConfig.rescueTarget }
      : null,
    apples,
    portal: { ...(levelConfig.portal || { row: 1, col: 6 }) },
    objective: levelConfig.objective || "reach_portal",
    targetLength: levelConfig.targetLength || 4,
    targetAppleCount: apples.length,
    collected: 0,
    moves: 0,
    moveLimit: levelConfig.moveLimit || 45,
    score: 0,
    stars: 3,
    status: "playing",
    falling: false,
    failReason: null,
    previousState: null,
    checkpoint: null,
    hint: null,
    hintPath: [],
    hintActive: false,
    hintsUsed: 0,
    boostersUsed: 0,
    restartsUsed: 0,
    revivesUsed: 0,
    lastCollected: null,
    lastAppleType: null,
    specialEffectBanner: null,
  };

  baseState.checkpoint = createCheckpointSnapshot(baseState);
  return baseState;
}

export function gameReducer(state, action) {
  switch (action.type) {
    case "RESTART": {
      const fresh = createInitialGameState(state.levelConfig);
      return {
        ...fresh,
        restartsUsed: state.restartsUsed + 1,
      };
    }

    case "PAUSE": {
      if (state.status === "playing") {
        return { ...state, status: "paused" };
      }
      if (state.status === "paused") {
        return { ...state, status: "playing" };
      }
      return state;
    }

    case "UNDO": {
      if (!state.previousState || state.status !== "playing") return state;
      return {
        ...state,
        ...state.previousState,
        previousState: null,
        falling: false,
        hint: null,
        hintPath: [],
        hintActive: false,
        specialEffectBanner: null,
      };
    }

    case "HINT": {
      if (state.status !== "playing") return state;
      const path = computeHintPath(state);
      if (!path.length) {
        return {
          ...state,
          specialEffectBanner: "No clear path found — try Undo or Booster!",
        };
      }
      return {
        ...state,
        hint: path[0].direction,
        hintPath: path,
        hintActive: true,
        hintsUsed: state.hintsUsed + 1,
      };
    }

    case "USE_BOOSTER": {
      if (state.status !== "playing") return state;
      return {
        ...state,
        spikes: [],
        breakableBlocks: [],
        boostersUsed: state.boostersUsed + 1,
        specialEffectBanner:
          "MAGIC BOOSTER! All Traps & Cracked Blocks Cleared!",
      };
    }

    case "ADD_EXTRA_MOVES": {
      const extra = action.extraMoves || 5;
      return {
        ...state,
        moveLimit: state.moveLimit + extra,
        status: "playing",
        failReason: null,
        specialEffectBanner: `+${extra} Extra Moves Added!`,
      };
    }

    case "REVIVE": {
      if (!state.checkpoint) return state;
      return {
        ...state,
        ...state.checkpoint,
        status: "playing",
        falling: false,
        failReason: null,
        revivesUsed: state.revivesUsed + 1,
        specialEffectBanner: "Revived at Last Safe Checkpoint!",
      };
    }

    case "FALL_STEP": {
      if (state.status !== "playing" || !state.falling) return state;

      const fallenWorm = state.worm.map((seg) => ({
        row: seg.row + 1,
        col: seg.col,
      }));

      // Snake fell below the screen -> Game Over by falling
      if (fallenWorm.some((seg) => seg.row >= GRID_SIZE + 2)) {
        return {
          ...state,
          worm: fallenWorm,
          falling: false,
          status: "lost",
          failReason: "FELL_OFF_PLATFORM",
        };
      }

      if (fallenWorm.some((seg) => hasPos(state.spikes, seg.row, seg.col))) {
        return {
          ...state,
          worm: fallenWorm,
          falling: false,
          status: "lost",
          failReason: "HIT_SPIKE",
        };
      }

      if (
        samePos(fallenWorm[0], state.portal) &&
        isObjectiveMet(state, fallenWorm)
      ) {
        const efficiency =
          state.moves <= Math.ceil(state.moveLimit * 0.65) ? 3 : 2;
        return {
          ...state,
          worm: fallenWorm,
          falling: false,
          status: "won",
          stars: efficiency,
          score: state.score + 500,
        };
      }

      const landed = hasWormSupport(fallenWorm, state);
      const nextCheckpoint = landed
        ? createCheckpointSnapshot({ ...state, worm: fallenWorm })
        : state.checkpoint;

      return {
        ...state,
        worm: fallenWorm,
        falling: !landed,
        checkpoint: nextCheckpoint,
      };
    }

    case "MOVE": {
      if (state.status !== "playing" || state.falling) return state;

      const delta = DIRS[action.direction];
      if (!delta) return state;

      const head = state.worm[0];
      let nextRow = head.row + delta.dr;
      let nextCol = head.col + delta.dc;

      // If snake moves off the far outer edge of the full screen, trigger fall Game Over
      if (!inPlayArea(nextRow, nextCol)) {
        return {
          ...state,
          direction: action.direction,
          status: "lost",
          failReason: "FELL_OFF_PLATFORM",
        };
      }

      // Solid terrain check
      if (
        hasPos(state.platforms, nextRow, nextCol) ||
        hasPos(state.breakableBlocks, nextRow, nextCol) ||
        hasPos(state.lockedGates, nextRow, nextCol)
      ) {
        return { ...state, direction: action.direction };
      }

      // Stone boulder push check
      let nextBlocks = cloneList(state.blocks);
      const blockIdx = nextBlocks.findIndex(
        (b) => b.row === nextRow && b.col === nextCol,
      );
      if (blockIdx !== -1) {
        const pushRow = nextRow + delta.dr;
        const pushCol = nextCol + delta.dc;
        if (!inPlayArea(pushRow, pushCol)) {
          return { ...state, direction: action.direction };
        }
        const pushBlocked =
          hasPos(state.platforms, pushRow, pushCol) ||
          hasPos(state.breakableBlocks, pushRow, pushCol) ||
          hasPos(nextBlocks, pushRow, pushCol) ||
          hasPos(state.lockedGates, pushRow, pushCol) ||
          hasPos(state.spikes, pushRow, pushCol) ||
          hasPos(state.apples, pushRow, pushCol) ||
          hasPos(state.worm, pushRow, pushCol) ||
          samePos(state.portal, { row: pushRow, col: pushCol });

        if (pushBlocked) {
          return { ...state, direction: action.direction };
        }
        nextBlocks[blockIdx] = { row: pushRow, col: pushCol };
      }

      const appleIdx = state.apples.findIndex(
        (a) => a.row === nextRow && a.col === nextCol,
      );
      const ateApple = appleIdx !== -1 ? state.apples[appleIdx] : null;
      const bodyToKeep = ateApple ? state.worm : state.worm.slice(0, -1);

      // Prevent reversing directly into neck or self-collision
      if (hasPos(bodyToKeep, nextRow, nextCol)) {
        return { ...state, direction: action.direction };
      }

      const snapshotBeforeMove = createCheckpointSnapshot(state);

      // Teleporter warp check
      const enteredTp = state.teleporters.find(
        (t) => t.row === nextRow && t.col === nextCol,
      );
      if (enteredTp && state.teleporters.length > 1) {
        const exitTp =
          state.teleporters.find(
            (t) => t.row !== nextRow || t.col !== nextCol,
          ) || enteredTp;
        nextRow = exitTp.row;
        nextCol = exitTp.col;
      }

      let nextWorm = [{ row: nextRow, col: nextCol }, ...cloneList(bodyToKeep)];
      if (ateApple?.type === "mega") {
        const tail = nextWorm[nextWorm.length - 1];
        nextWorm.push({ ...tail });
      }

      // Ice tile slide
      if (hasPos(state.iceTiles, nextRow, nextCol)) {
        const slideRow = nextRow + delta.dr;
        const slideCol = nextCol + delta.dc;
        if (
          inPlayArea(slideRow, slideCol) &&
          !hasPos(state.platforms, slideRow, slideCol) &&
          !hasPos(state.breakableBlocks, slideRow, slideCol) &&
          !hasPos(nextBlocks, slideRow, slideCol) &&
          !hasPos(state.lockedGates, slideRow, slideCol) &&
          !hasPos(nextWorm, slideRow, slideCol)
        ) {
          nextWorm = [
            { row: slideRow, col: slideCol },
            ...nextWorm.slice(0, -1),
          ];
        }
      }

      const headAfter = nextWorm[0];

      // Spike trap collision
      if (hasPos(state.spikes, headAfter.row, headAfter.col)) {
        return {
          ...state,
          worm: nextWorm,
          direction: action.direction,
          moves: state.moves + 1,
          status: "lost",
          failReason: "HIT_SPIKE",
        };
      }

      // Apple collection & special effects
      const nextApples = cloneList(state.apples);
      let nextCollected = state.collected;
      let nextScore = state.score;
      let nextMoveLimit = state.moveLimit;
      let banner = null;

      if (ateApple) {
        nextApples.splice(appleIdx, 1);
        nextCollected += 1;
        if (ateApple.type === "golden") {
          nextScore += 250;
          banner = "GOLDEN APPLE! +250 Score";
        } else if (ateApple.type === "mega") {
          nextScore += 300;
          banner = "MEGA APPLE! +2 Worm Length";
        } else if (ateApple.type === "time") {
          nextScore += 200;
          nextMoveLimit += 5;
          banner = "CHRONO APPLE! +5 Extra Moves";
        } else if (ateApple.type === "mystery") {
          nextScore += 500;
          nextMoveLimit += 2;
          banner = "MYSTERY APPLE! +500 Score & +2 Moves";
        } else {
          nextScore += 100;
        }
      }

      // Key & Rescue objectives
      let nextKey = state.keyItem ? { ...state.keyItem } : null;
      let nextGates = cloneList(state.lockedGates);
      if (nextKey && samePos(headAfter, nextKey)) {
        nextKey = null;
        nextGates = [];
        banner = "KEY COLLECTED! Gate Unlocked";
      }

      let nextRescue = state.rescueTarget ? { ...state.rescueTarget } : null;
      if (nextRescue && samePos(headAfter, nextRescue)) {
        nextRescue = null;
        nextScore += 300;
        banner = "SPRITE RESCUED! Portal Ready";
      }

      nextBlocks = settleBlocks(
        nextBlocks,
        {
          platforms: state.platforms,
          breakableBlocks: state.breakableBlocks,
          apples: nextApples,
          portal: state.portal,
        },
        nextWorm,
      );

      const nextMoves = state.moves + 1;
      const updatedState = {
        ...state,
        worm: nextWorm,
        direction: action.direction,
        blocks: nextBlocks,
        apples: nextApples,
        collected: nextCollected,
        lockedGates: nextGates,
        keyItem: nextKey,
        rescueTarget: nextRescue,
        moves: nextMoves,
        moveLimit: nextMoveLimit,
        score: nextScore,
        previousState: snapshotBeforeMove,
        lastCollected: ateApple ? `${ateApple.row}-${ateApple.col}` : null,
        lastAppleType: ateApple ? ateApple.type : null,
        specialEffectBanner: banner,
        hint: null,
        hintPath: [],
        hintActive: false,
      };

      // Check Portal Victory
      if (
        samePos(headAfter, state.portal) &&
        isObjectiveMet(updatedState, nextWorm)
      ) {
        const stars =
          nextMoves <= Math.ceil(nextMoveLimit * 0.65)
            ? 3
            : nextMoves <= Math.ceil(nextMoveLimit * 0.85)
              ? 2
              : 1;
        return {
          ...updatedState,
          status: "won",
          stars,
          score: nextScore + 500,
        };
      }

      // Check Move Limit
      if (nextMoves >= nextMoveLimit) {
        return {
          ...updatedState,
          status: "lost",
          failReason: "NO_MOVES_LEFT",
        };
      }

      // Check Platform Support -> if completely off support, trigger gravity fall
      const supported = hasWormSupport(nextWorm, updatedState);
      return {
        ...updatedState,
        falling: !supported,
        checkpoint: supported
          ? createCheckpointSnapshot(updatedState)
          : state.checkpoint,
      };
    }

    default:
      return state;
  }
}
