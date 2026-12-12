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

// Allows snake to slither slightly past platform edges before gravity drops it
const inPlayArea = (row, col) =>
  row >= -2 && row < GRID_SIZE + 2 && col >= -4 && col < GRID_SIZE + 4;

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

function settleBlocks(blocks, pits, state, worm) {
  const settled = cloneList(blocks);
  const remainingPits = cloneList(pits);
  let moved = true;

  while (moved) {
    moved = false;
    for (let i = settled.length - 1; i >= 0; i -= 1) {
      const b = settled[i];
      const nextRow = b.row + 1;

      // Block drops into a pit -> plugs the pit to form a solid bridge!
      const pitIdx = remainingPits.findIndex(
        (p) => p.row === nextRow && p.col === b.col,
      );
      if (pitIdx !== -1) {
        b.row = nextRow;
        remainingPits.splice(pitIdx, 1);
        moved = true;
        continue;
      }

      if (nextRow >= GRID_SIZE) {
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

  return { blocks: settled, pits: remainingPits };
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

function serializeSolverState(sim) {
  const w = sim.worm.map((s) => `${s.row},${s.col}`).join(";");
  const a = sim.apples.map((x) => `${x.row},${x.col}`).join(";");
  const b = sim.blocks.map((x) => `${x.row},${x.col}`).join(";");
  const p = sim.pits.map((x) => `${x.row},${x.col}`).join(";");
  return `${w}|${a}|${b}|${p}|${sim.lockedGates.length}|${sim.rescueTarget ? 1 : 0}`;
}

function computeHintPath(state) {
  if (!state?.worm?.length || !state?.portal) return [];

  const initialSim = {
    worm: cloneList(state.worm),
    apples: cloneList(state.apples),
    blocks: cloneList(state.blocks),
    pits: cloneList(state.pits),
    collected: state.collected,
    lockedGates: cloneList(state.lockedGates),
    keyItem: state.keyItem ? { ...state.keyItem } : null,
    rescueTarget: state.rescueTarget ? { ...state.rescueTarget } : null,
    moves: state.moves,
    moveLimit: state.moveLimit,
    path: [],
  };

  const queue = [initialSim];
  const visited = new Set([serializeSolverState(initialSim)]);
  let iterations = 0;
  const MAX_ITERATIONS = 10000;

  while (queue.length > 0 && iterations < MAX_ITERATIONS) {
    iterations += 1;
    const curr = queue.shift();
    const head = curr.worm[0];

    if (
      samePos(head, state.portal) &&
      curr.collected >= state.targetAppleCount &&
      curr.lockedGates.length === 0 &&
      !curr.rescueTarget &&
      (state.objective !== "length" ||
        curr.worm.length >= (state.targetLength || 4))
    ) {
      return curr.path;
    }

    if (curr.moves >= curr.moveLimit) continue;

    for (const [dirName, delta] of Object.entries(DIRS)) {
      let nr = head.row + delta.dr;
      let nc = head.col + delta.dc;

      if (!inGrid(nr, nc)) continue;
      if (
        hasPos(state.platforms, nr, nc) ||
        hasPos(state.breakableBlocks, nr, nc) ||
        hasPos(state.spikes, nr, nc) ||
        hasPos(curr.pits, nr, nc) ||
        hasPos(curr.lockedGates, nr, nc)
      ) {
        continue;
      }

      // Horizontal-only block push simulation
      let nextBlocks = cloneList(curr.blocks);
      let nextPits = cloneList(curr.pits);
      const blkIdx = nextBlocks.findIndex((b) => b.row === nr && b.col === nc);
      if (blkIdx !== -1) {
        if (delta.dr !== 0) continue;
        const pr = nr;
        const pc = nc + delta.dc;
        if (!inGrid(pr, pc)) continue;
        const pushBlocked =
          hasPos(state.platforms, pr, pc) ||
          hasPos(state.breakableBlocks, pr, pc) ||
          hasPos(nextBlocks, pr, pc) ||
          hasPos(curr.lockedGates, pr, pc) ||
          hasPos(state.spikes, pr, pc) ||
          hasPos(curr.apples, pr, pc) ||
          hasPos(curr.worm, pr, pc) ||
          samePos(state.portal, { row: pr, col: pc });
        if (pushBlocked) continue;
        nextBlocks[blkIdx] = { row: pr, col: pc };
      }

      const appleIdx = curr.apples.findIndex(
        (a) => a.row === nr && a.col === nc,
      );
      const ateApple = appleIdx !== -1 ? curr.apples[appleIdx] : null;
      const bodyToCheck = ateApple ? curr.worm : curr.worm.slice(0, -1);
      if (hasPos(bodyToCheck, nr, nc)) continue;

      // Teleporter simulation
      const enteredTp = (state.teleporters || []).find(
        (t) => t.row === nr && t.col === nc,
      );
      if (enteredTp && state.teleporters.length > 1) {
        const exitTp =
          state.teleporters.find((t) => t.row !== nr || t.col !== nc) ||
          enteredTp;
        nr = exitTp.row;
        nc = exitTp.col;
      }

      let nextWorm = [{ row: nr, col: nc }, ...cloneList(bodyToCheck)];
      if (ateApple?.type === "mega") {
        nextWorm.push({ ...nextWorm[nextWorm.length - 1] });
      }

      // Ice slide simulation
      if (hasPos(state.iceTiles || [], nr, nc)) {
        const sr = nr + delta.dr;
        const sc = nc + delta.dc;
        if (
          inGrid(sr, sc) &&
          !hasPos(state.platforms, sr, sc) &&
          !hasPos(state.breakableBlocks, sr, sc) &&
          !hasPos(nextBlocks, sr, sc) &&
          !hasPos(curr.lockedGates, sr, sc) &&
          !hasPos(nextWorm, sr, sc)
        ) {
          nextWorm = [{ row: sr, col: sc }, ...nextWorm.slice(0, -1)];
        }
      }

      const headAfter = nextWorm[0];
      if (
        hasPos(state.spikes, headAfter.row, headAfter.col) ||
        hasPos(nextPits, headAfter.row, headAfter.col)
      ) {
        continue;
      }

      const nextApples = cloneList(curr.apples);
      let nextCollected = curr.collected;
      let nextMoveLimit = curr.moveLimit;
      if (ateApple) {
        nextApples.splice(appleIdx, 1);
        nextCollected += 1;
        if (ateApple.type === "time") nextMoveLimit += 5;
        if (ateApple.type === "mystery") nextMoveLimit += 2;
      }

      let nextKey = curr.keyItem ? { ...curr.keyItem } : null;
      let nextGates = cloneList(curr.lockedGates);
      if (nextKey && samePos(headAfter, nextKey)) {
        nextKey = null;
        nextGates = [];
      }

      let nextRescue = curr.rescueTarget ? { ...curr.rescueTarget } : null;
      if (nextRescue && samePos(headAfter, nextRescue)) {
        nextRescue = null;
      }

      const settledRes = settleBlocks(
        nextBlocks,
        nextPits,
        {
          platforms: state.platforms,
          breakableBlocks: state.breakableBlocks,
          apples: nextApples,
          portal: state.portal,
        },
        nextWorm,
      );
      nextBlocks = settledRes.blocks;
      nextPits = settledRes.pits;

      let fellOut = false;
      while (
        !samePos(nextWorm[0], state.portal) &&
        !hasWormSupport(nextWorm, {
          platforms: state.platforms,
          blocks: nextBlocks,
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
        if (
          nextWorm.some(
            (s) =>
              hasPos(state.spikes, s.row, s.col) ||
              hasPos(nextPits, s.row, s.col),
          )
        ) {
          fellOut = true;
          break;
        }
        const fallAppleIdx = nextApples.findIndex((a) =>
          samePos(a, nextWorm[0]),
        );
        if (fallAppleIdx !== -1) {
          const fApple = nextApples[fallAppleIdx];
          nextApples.splice(fallAppleIdx, 1);
          nextCollected += 1;
          nextWorm.push({ ...nextWorm[nextWorm.length - 1] });
          if (fApple.type === "time") nextMoveLimit += 5;
        }
        if (nextKey && samePos(nextWorm[0], nextKey)) {
          nextKey = null;
          nextGates = [];
        }
        if (nextRescue && samePos(nextWorm[0], nextRescue)) {
          nextRescue = null;
        }
      }
      if (fellOut) continue;

      const nextSim = {
        worm: nextWorm,
        apples: nextApples,
        blocks: nextBlocks,
        pits: nextPits,
        collected: nextCollected,
        lockedGates: nextGates,
        keyItem: nextKey,
        rescueTarget: nextRescue,
        moves: curr.moves + 1,
        moveLimit: nextMoveLimit,
        path: [
          ...curr.path,
          { row: headAfter.row, col: headAfter.col, direction: dirName },
        ],
      };

      const visitKey = serializeSolverState(nextSim);
      if (!visited.has(visitKey)) {
        visited.add(visitKey);
        queue.push(nextSim);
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
  pits: cloneList(state.pits),
  lockedGates: cloneList(state.lockedGates),
  keyItem: state.keyItem ? { ...state.keyItem } : null,
  rescueTarget: state.rescueTarget ? { ...state.rescueTarget } : null,
  collected: state.collected,
  moves: state.moves,
  score: state.score,
});

function resolveInitialWorm(levelConfig) {
  if (Array.isArray(levelConfig.worm) && levelConfig.worm.length > 0) {
    return cloneList(levelConfig.worm);
  }
  const start = levelConfig.wormStart || { row: 6, col: 2 };
  const dir = levelConfig.direction || "right";
  const stepBack = dir === "left" ? 1 : -1;
  return [
    { row: start.row, col: start.col },
    { row: start.row, col: start.col + stepBack },
    { row: start.row, col: start.col + stepBack * 2 },
  ];
}

export function createInitialGameState(levelConfig) {
  const initialWorm = resolveInitialWorm(levelConfig);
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
          specialEffectBanner: state.previousState
            ? "Blocked path! Tap UNDO to rewind or BOOST to clear traps."
            : "Try moving toward the apples first to reach the portal!",
        };
      }
      return {
        ...state,
        hint: path[0].direction,
        hintPath: path,
        hintActive: true,
        hintsUsed: state.hintsUsed + 1,
        specialEffectBanner: null,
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
          "MAGIC BOOSTER! All Spikes & Cracked Blocks Cleared!",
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

      let fallenWorm = state.worm.map((seg) => ({
        row: seg.row + 1,
        col: seg.col,
      }));

      // Snake fell below the screen -> Game Over
      if (fallenWorm.some((seg) => seg.row >= GRID_SIZE + 1)) {
        return {
          ...state,
          worm: fallenWorm,
          falling: false,
          status: "lost",
          failReason: "FELL_OFF_PLATFORM",
        };
      }

      // Check spike or pit collision while falling
      if (fallenWorm.some((seg) => hasPos(state.spikes, seg.row, seg.col))) {
        return {
          ...state,
          worm: fallenWorm,
          falling: false,
          status: "lost",
          failReason: "HIT_SPIKE",
        };
      }

      if (fallenWorm.some((seg) => hasPos(state.pits, seg.row, seg.col))) {
        return {
          ...state,
          worm: fallenWorm,
          falling: false,
          status: "lost",
          failReason: "FELL_IN_PIT",
        };
      }

      // Check mid-fall apple / key / rescue pickup by head
      const head = fallenWorm[0];
      const nextApples = cloneList(state.apples);
      let nextCollected = state.collected;
      let nextScore = state.score;
      let nextMoveLimit = state.moveLimit;
      let lastCollected = null;
      let lastAppleType = null;
      let banner = state.specialEffectBanner;

      const fallAppleIdx = nextApples.findIndex((a) => samePos(a, head));
      if (fallAppleIdx !== -1) {
        const ate = nextApples[fallAppleIdx];
        nextApples.splice(fallAppleIdx, 1);
        nextCollected += 1;
        lastCollected = `${ate.row}-${ate.col}`;
        lastAppleType = ate.type;
        fallenWorm = [...fallenWorm, { ...fallenWorm[fallenWorm.length - 1] }];
        if (ate.type === "mega") {
          fallenWorm.push({ ...fallenWorm[fallenWorm.length - 1] });
          nextScore += 300;
          banner = "MEGA APPLE! +2 Worm Length";
        } else if (ate.type === "golden") {
          nextScore += 250;
          banner = "GOLDEN APPLE! +250 Score";
        } else if (ate.type === "time") {
          nextScore += 200;
          nextMoveLimit += 5;
          banner = "CHRONO APPLE! +5 Extra Moves";
        } else if (ate.type === "mystery") {
          nextScore += 500;
          nextMoveLimit += 2;
          banner = "MYSTERY APPLE! +500 Score & +2 Moves";
        } else {
          nextScore += 100;
        }
      }

      let nextKey = state.keyItem ? { ...state.keyItem } : null;
      let nextGates = cloneList(state.lockedGates);
      if (nextKey && samePos(head, nextKey)) {
        nextKey = null;
        nextGates = [];
        banner = "KEY COLLECTED! Gate Unlocked";
      }

      let nextRescue = state.rescueTarget ? { ...state.rescueTarget } : null;
      if (nextRescue && samePos(head, nextRescue)) {
        nextRescue = null;
        nextScore += 300;
        banner = "SPRITE RESCUED! Portal Ready";
      }

      const updatedFallState = {
        ...state,
        worm: fallenWorm,
        apples: nextApples,
        collected: nextCollected,
        lockedGates: nextGates,
        keyItem: nextKey,
        rescueTarget: nextRescue,
        score: nextScore,
        moveLimit: nextMoveLimit,
        lastCollected,
        lastAppleType,
        specialEffectBanner: banner,
      };

      if (
        samePos(head, state.portal) &&
        isObjectiveMet(updatedFallState, fallenWorm)
      ) {
        const efficiency =
          state.moves <= Math.ceil(nextMoveLimit * 0.65) ? 3 : 2;
        return {
          ...updatedFallState,
          falling: false,
          status: "won",
          stars: efficiency,
          score: nextScore + 500,
        };
      }

      const landed = hasWormSupport(fallenWorm, updatedFallState);
      const nextCheckpoint = landed
        ? createCheckpointSnapshot(updatedFallState)
        : state.checkpoint;

      return {
        ...updatedFallState,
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

      // If snake moves off the far outer edge, trigger fall Game Over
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

      // Stone boulder push check (horizontal push only)
      let nextBlocks = cloneList(state.blocks);
      let nextPits = cloneList(state.pits);
      const blockIdx = nextBlocks.findIndex(
        (b) => b.row === nextRow && b.col === nextCol,
      );
      if (blockIdx !== -1) {
        if (delta.dr !== 0) {
          return { ...state, direction: action.direction };
        }
        const pushRow = nextRow;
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

        // If pushed directly into a pit, fill the pit immediately!
        const pushedPitIdx = nextPits.findIndex(
          (p) => p.row === pushRow && p.col === pushCol,
        );
        if (pushedPitIdx !== -1) {
          nextPits.splice(pushedPitIdx, 1);
        }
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

      // Black hole / Pit hazard collision
      if (hasPos(nextPits, headAfter.row, headAfter.col)) {
        return {
          ...state,
          worm: nextWorm,
          direction: action.direction,
          moves: state.moves + 1,
          status: "lost",
          failReason: "FELL_IN_PIT",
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

      const settledRes = settleBlocks(
        nextBlocks,
        nextPits,
        {
          platforms: state.platforms,
          breakableBlocks: state.breakableBlocks,
          apples: nextApples,
          portal: state.portal,
        },
        nextWorm,
      );
      nextBlocks = settledRes.blocks;
      nextPits = settledRes.pits;

      // Advance hint path smoothly if player followed the suggested step
      let nextHintPath = [];
      let nextHint = null;
      let nextHintActive = false;
      if (state.hintActive && state.hintPath.length > 0) {
        if (state.hintPath[0].direction === action.direction) {
          nextHintPath = state.hintPath.slice(1);
          nextHint = nextHintPath[0]?.direction || null;
          nextHintActive = nextHintPath.length > 0;
        }
      }

      const nextMoves = state.moves + 1;
      const updatedState = {
        ...state,
        worm: nextWorm,
        direction: action.direction,
        blocks: nextBlocks,
        pits: nextPits,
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
        hint: nextHint,
        hintPath: nextHintPath,
        hintActive: nextHintActive,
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
