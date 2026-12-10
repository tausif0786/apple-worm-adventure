import {
  BOARD_SIZE,
  isOutOfBounds,
  isSameCell,
  hasCellMatch,
  canPushBlock,
  applyGravity,
} from "./collision";
import { validatePortalCompletion } from "./objectiveManager";
import { getAppleEffect } from "./scoreManager";

export const DIRECTION_VECTORS = {
  up: { row: -1, col: 0 },
  down: { row: 1, col: 0 },
  left: { row: 0, col: -1 },
  right: { row: 0, col: 1 },
};

export function createSafeInitialWorm(
  wormStart,
  blockedKeys = new Set(),
  boardSize = BOARD_SIZE,
) {
  const head = wormStart || { row: 6, col: 2 };
  const neighbors = [
    { row: 0, col: -1 },
    { row: 0, col: 1 },
    { row: -1, col: 0 },
    { row: 1, col: 0 },
  ];

  const isFree = (cell) =>
    !isOutOfBounds(cell, boardSize) &&
    !(cell.row === head.row && cell.col === head.col) &&
    !blockedKeys.has(`${cell.row}-${cell.col}`);

  for (const d1 of neighbors) {
    const body = { row: head.row + d1.row, col: head.col + d1.col };
    if (!isFree(body)) continue;

    for (const d2 of neighbors) {
      const tail = { row: body.row + d2.row, col: body.col + d2.col };
      if (isFree(tail) && !(tail.row === body.row && tail.col === body.col)) {
        return [head, body, tail];
      }
    }
  }

  return [head];
}

export function getNextHeadPosition(head, direction) {
  const delta = DIRECTION_VECTORS[direction];
  if (!delta) return null;
  return {
    row: head.row + delta.row,
    col: head.col + delta.col,
  };
}

function serializeSimState(sim) {
  const w = sim.worm.map((s) => `${s.row},${s.col}`).join(";");
  const a = sim.apples.map((x) => `${x.row},${x.col}`).join(";");
  const b = sim.blocks.map((x) => `${x.row},${x.col}`).join(";");
  return `${w}|${a}|${b}|${sim.hasKey ? 1 : 0}|${sim.rescued ? 1 : 0}`;
}

function simulateSingleMove(sim, direction, staticCtx) {
  const delta = DIRECTION_VECTORS[direction];
  const head = sim.worm[0];
  const nextHead = { row: head.row + delta.row, col: head.col + delta.col };

  if (
    isOutOfBounds(nextHead, BOARD_SIZE) ||
    hasCellMatch(staticCtx.spikes, nextHead) ||
    hasCellMatch(staticCtx.pits, nextHead) ||
    hasCellMatch(staticCtx.platforms, nextHead) ||
    hasCellMatch(sim.lockedGates, nextHead)
  ) {
    return null;
  }

  let updatedBlocks = sim.blocks;
  const blockIndex = updatedBlocks.findIndex((b) => isSameCell(b, nextHead));
  if (blockIndex !== -1) {
    if (delta.row !== 0) return null;
    const blockDest = {
      row: nextHead.row,
      col: nextHead.col + delta.col,
    };
    const canPush = canPushBlock({
      blockDestination: blockDest,
      blocks: updatedBlocks,
      blockIndex,
      platforms: staticCtx.platforms,
      spikes: staticCtx.spikes,
      lockedGates: sim.lockedGates,
      worm: sim.worm,
      apples: sim.apples,
      portal: staticCtx.portal,
    });
    if (!canPush) return null;
    updatedBlocks = updatedBlocks.map((b, idx) =>
      idx === blockIndex ? blockDest : b,
    );
  }

  const appleIndex = sim.apples.findIndex((a) => isSameCell(a, nextHead));
  const eatingApple = appleIndex !== -1;
  const eatenApple = eatingApple ? sim.apples[appleIndex] : null;
  const bodyToCheck = eatingApple ? sim.worm : sim.worm.slice(0, -1);
  if (hasCellMatch(bodyToCheck, nextHead)) return null;

  let hasKey = sim.hasKey;
  let keyItem = sim.keyItem;
  let lockedGates = sim.lockedGates;
  if (keyItem && isSameCell(keyItem, nextHead)) {
    hasKey = true;
    keyItem = null;
    lockedGates = [];
  }

  let rescued = sim.rescued;
  let rescueTarget = sim.rescueTarget;
  if (rescueTarget && isSameCell(rescueTarget, nextHead)) {
    rescued = true;
    rescueTarget = null;
  }

  const appleEffect = eatingApple
    ? getAppleEffect(eatenApple, staticCtx.levelId || 1, sim.moves)
    : { growth: 0, extraMoves: 0 };

  const collected = sim.collected + (eatingApple ? 1 : 0);
  const nextMoves = sim.moves + 1;
  const effectiveMoveLimit =
    (sim.moveLimit || staticCtx.moveLimit || 50) +
    (appleEffect.extraMoves || 0);

  const updatedWorm = [nextHead, ...sim.worm];
  if (!eatingApple) {
    updatedWorm.pop();
  } else if (appleEffect.growth > 1) {
    const tail = updatedWorm[updatedWorm.length - 1];
    updatedWorm.push({ ...tail });
  }

  const portalCheck = validatePortalCompletion({
    nextHead,
    portal: staticCtx.portal,
    collected,
    targetAppleCount: staticCtx.targetAppleCount,
    objective: staticCtx.objective,
    wormLength: updatedWorm.length,
    targetLength: staticCtx.targetLength,
    hasKey,
    rescued,
    moves: nextMoves,
    moveLimit: effectiveMoveLimit,
  });

  if (portalCheck.reached && !portalCheck.unlocked) return null;
  if (portalCheck.unlocked) {
    return {
      won: true,
      nextHead,
      nextState: {
        ...sim,
        worm: updatedWorm,
        blocks: updatedBlocks,
        apples: [],
        collected,
        moves: nextMoves,
        moveLimit: effectiveMoveLimit,
        hasKey,
        keyItem,
        lockedGates,
        rescued,
        rescueTarget,
      },
    };
  }

  if (effectiveMoveLimit && nextMoves >= effectiveMoveLimit) return null;

  const remainingApples = eatingApple
    ? sim.apples.filter((_, idx) => idx !== appleIndex)
    : sim.apples;

  let curWorm = updatedWorm;
  let curBlocks = updatedBlocks;
  for (let drop = 0; drop < BOARD_SIZE; drop++) {
    const grav = applyGravity(
      curWorm,
      curBlocks,
      staticCtx.platforms,
      staticCtx.spikes,
      remainingApples,
      staticCtx.pits,
      lockedGates,
      staticCtx.portal,
    );
    if (grav.lost) return null;
    curWorm = grav.worm;
    curBlocks = grav.blocks;
    if (!grav.falling) break;
  }

  return {
    won: false,
    nextHead,
    nextState: {
      worm: curWorm,
      apples: remainingApples,
      blocks: curBlocks,
      lockedGates,
      keyItem,
      rescueTarget,
      hasKey,
      rescued,
      collected,
      moves: nextMoves,
      moveLimit: effectiveMoveLimit,
    },
  };
}

export function solveLevelRoute(state) {
  if (!state?.worm?.length || !state?.portal) return [];

  const staticCtx = {
    levelId: state.levelId || 1,
    platforms: state.platforms || [],
    spikes: state.spikes || [],
    pits: state.pits || [],
    portal: state.portal,
    targetAppleCount: state.targetAppleCount ?? state.apples.length,
    objective: state.objective || "reach_portal",
    targetLength: state.targetLength || 0,
    moveLimit: state.moveLimit || 50,
  };

  const initialSim = {
    worm: state.worm.map((s) => ({ ...s })),
    apples: (state.apples || []).map((a) => ({ ...a })),
    blocks: (state.blocks || []).map((b) => ({ ...b })),
    lockedGates: (state.lockedGates || []).map((g) => ({ ...g })),
    keyItem: state.keyItem ? { ...state.keyItem } : null,
    rescueTarget: state.rescueTarget ? { ...state.rescueTarget } : null,
    hasKey: Boolean(state.hasKey),
    rescued: Boolean(state.rescued),
    collected: state.collected || 0,
    moves: state.moves || 0,
    moveLimit: state.moveLimit || 50,
  };

  const queue = [{ sim: initialSim, steps: [] }];
  const visited = new Set([serializeSimState(initialSim)]);
  const dirs = ["up", "right", "left", "down"];
  let iterations = 0;
  const MAX_ITERATIONS = 18000;

  while (queue.length > 0 && iterations < MAX_ITERATIONS) {
    iterations += 1;
    const { sim, steps } = queue.shift();

    for (const dir of dirs) {
      const outcome = simulateSingleMove(sim, dir, staticCtx);
      if (!outcome) continue;

      const nextSteps = [
        ...steps,
        {
          direction: dir,
          row: outcome.nextHead.row,
          col: outcome.nextHead.col,
        },
      ];

      if (outcome.won) {
        return nextSteps;
      }

      const key = serializeSimState(outcome.nextState);
      if (!visited.has(key)) {
        visited.add(key);
        queue.push({ sim: outcome.nextState, steps: nextSteps });
      }
    }
  }

  return [];
}

export function findHintRoute(state) {
  const steps = solveLevelRoute(state);
  return {
    direction: steps[0]?.direction || null,
    path: steps,
  };
}

export function findHintDirection(state) {
  return solveLevelRoute(state)[0]?.direction || null;
}
