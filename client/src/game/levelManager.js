import levelData from "../data/levels/levelData.js";
import { BOARD_SIZE } from "./collision";
import { solveLevelRoute } from "./movement";

function assignSpecialAppleType(levelNum, idx, totalApples) {
  if (levelNum === 1) {
    return idx === totalApples - 1 ? "golden" : "normal";
  }
  if (idx === totalApples - 1) return "golden";

  if (idx === 1 && levelNum >= 4) {
    if (levelNum % 3 === 1) return "mega";
    if (levelNum % 3 === 2) return "time";
    return "mystery";
  }
  if (idx === 2 && levelNum >= 14 && levelNum % 2 === 0) {
    return levelNum % 4 === 0 ? "mystery" : "time";
  }
  return "normal";
}

function getTierConfig(levelNum) {
  if (levelNum <= 10) {
    return {
      difficulty: "tutorial",
      moveLimit: 46 - Math.floor((levelNum - 1) / 2),
      spikeCount: 0,
    };
  }
  if (levelNum <= 20) {
    return {
      difficulty: "easy",
      moveLimit: 42 - Math.floor((levelNum - 11) / 2),
      spikeCount: levelNum >= 14 ? 2 : 1,
    };
  }
  if (levelNum <= 30) {
    return {
      difficulty: "medium",
      moveLimit: 39 - Math.floor((levelNum - 21) / 2),
      spikeCount: 2,
    };
  }
  if (levelNum <= 40) {
    return {
      difficulty: "hard",
      moveLimit: 36 - Math.floor((levelNum - 31) / 2),
      spikeCount: levelNum >= 35 ? 3 : 2,
    };
  }
  return {
    difficulty: "expert",
    moveLimit: 33 - Math.floor((levelNum - 41) / 2),
    spikeCount: 3,
  };
}

function getLayoutSignature(lvl) {
  const p = lvl.platforms
    .map((x) => `${x.row},${x.col}`)
    .sort()
    .join(";");
  const a = lvl.apples
    .map((x) => `${x.row},${x.col}`)
    .sort()
    .join(";");
  const b = lvl.blocks
    .map((x) => `${x.row},${x.col}`)
    .sort()
    .join(";");
  return `${lvl.wormStart.row},${lvl.wormStart.col}|${lvl.portal.row},${lvl.portal.col}|${p}|${a}|${b}`;
}

function generateCandidateLevel(levelNum, attempt, raw = {}, options = {}) {
  const tier = getTierConfig(levelNum);
  const shape = (levelNum * 3 + attempt) % 8;
  const shift = (levelNum + attempt) % 2;

  let wormStart = { row: 6, col: 2 };
  const platforms = [];
  const pits = [];
  const blocks = [];
  const spikes = [];
  const iceTiles = [];
  const breakableBlocks = [];
  let teleporters = [];
  let rawApples = [];
  let portal = { row: 2, col: 7 };
  let candidateSpikes = [];

  const addFloor = (skipCols = []) => {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (!skipCols.includes(c)) {
        platforms.push({ row: 7, col: c });
      }
    }
  };

  switch (shape) {
    case 0: {
      // Shape 0: Rightward Grove Staircase
      wormStart = { row: 6, col: 2 };
      addFloor();
      platforms.push(
        { row: 5, col: 5 },
        { row: 5, col: 6 },
        { row: 3, col: 6 },
        { row: 3, col: 7 },
      );
      rawApples = [
        { row: 6, col: 4 },
        { row: 4, col: 5 },
        { row: 2, col: 6 },
      ];
      if (levelNum >= 11) rawApples.push({ row: 6, col: 6 });
      portal = { row: 2, col: 7 };
      candidateSpikes = [
        { row: 6, col: 7 },
        { row: 6, col: 0 },
        { row: 4, col: 7 },
      ];
      break;
    }

    case 1: {
      // Shape 1: Leftward Sky Terrace (Start on Right, Climb Left)
      wormStart = { row: 6, col: 6 };
      addFloor();
      platforms.push(
        { row: 5, col: 2 },
        { row: 5, col: 3 },
        { row: 3, col: 1 },
        { row: 3, col: 2 },
        { row: 2, col: 0 },
      );
      rawApples = [
        { row: 6, col: 3 },
        { row: 4, col: 2 },
        { row: 2, col: 1 },
        { row: 1, col: 0 },
      ];
      portal = { row: 2, col: 0 };
      if (rawApples[3].row === 1) portal = { row: 1, col: 1 };
      candidateSpikes = [
        { row: 6, col: 0 },
        { row: 6, col: 7 },
        { row: 4, col: 3 },
      ];
      break;
    }

    case 2: {
      // Shape 2: Center Canyon Stone Bridge
      wormStart = { row: 6, col: 2 };
      if (!options.noPit) {
        addFloor([5]);
        pits.push({ row: 7, col: 5 });
        blocks.push({ row: 6, col: 4 });
      } else {
        addFloor();
      }
      platforms.push(
        { row: 5, col: 6 },
        { row: 5, col: 7 },
        { row: 3, col: 5 },
        { row: 3, col: 6 },
      );
      rawApples = [
        { row: 6, col: 3 },
        { row: 4, col: 6 },
        { row: 2, col: 5 },
      ];
      if (levelNum >= 12) rawApples.push({ row: 6, col: 0 });
      portal = { row: 2, col: 6 };
      candidateSpikes = [
        { row: 6, col: 7 },
        { row: 6, col: 1 },
        { row: 4, col: 5 },
      ];
      break;
    }

    case 3: {
      // Shape 3: Split Twin Islands (Left & Right Elevated Ledges)
      wormStart = { row: 6, col: 3 };
      addFloor();
      platforms.push(
        { row: 5, col: 1 },
        { row: 5, col: 2 },
        { row: 5, col: 5 },
        { row: 5, col: 6 },
        { row: 3, col: 4 },
        { row: 3, col: 5 },
        { row: 2, col: 6 },
        { row: 2, col: 7 },
      );
      rawApples = [
        { row: 4, col: 1 },
        { row: 6, col: 5 },
        { row: 2, col: 4 },
        { row: 1, col: 6 },
      ];
      portal = { row: 1, col: 7 };
      candidateSpikes = [
        { row: 6, col: 7 },
        { row: 6, col: 0 },
        { row: 4, col: 6 },
      ];
      break;
    }

    case 4: {
      // Shape 4: West-Side Block Bridge & High Crown
      wormStart = { row: 6, col: 5 };
      if (!options.noPit) {
        addFloor([2]);
        pits.push({ row: 7, col: 2 });
        blocks.push({ row: 6, col: 3 });
      } else {
        addFloor();
      }
      platforms.push(
        { row: 5, col: 0 },
        { row: 5, col: 1 },
        { row: 3, col: 1 },
        { row: 3, col: 2 },
        { row: 1, col: 2 },
        { row: 1, col: 3 },
      );
      rawApples = [
        { row: 6, col: 4 },
        { row: 4, col: 0 },
        { row: 2, col: 1 },
        { row: 0, col: 2 },
      ];
      portal = { row: 0, col: 3 };
      candidateSpikes = [
        { row: 6, col: 7 },
        { row: 6, col: 0 },
        { row: 4, col: 2 },
      ];
      break;
    }

    case 5: {
      // Shape 5: Central Tower Summit
      wormStart = { row: 6, col: 2 };
      addFloor();
      platforms.push(
        { row: 5, col: 3 },
        { row: 5, col: 4 },
        { row: 4, col: 5 },
        { row: 4, col: 6 },
        { row: 2, col: 3 },
        { row: 2, col: 4 },
        { row: 1, col: 2 },
      );
      rawApples = [
        { row: 6, col: 5 },
        { row: 4, col: 3 },
        { row: 3, col: 6 },
        { row: 1, col: 4 },
      ];
      portal = { row: 1, col: 3 };
      candidateSpikes = [
        { row: 6, col: 7 },
        { row: 6, col: 0 },
        { row: 5, col: 7 },
      ];
      break;
    }

    case 6: {
      // Shape 6: Zig-Zag Cliff Ascent
      wormStart = { row: 6, col: 2 };
      addFloor();
      platforms.push(
        { row: 5, col: 5 + shift },
        { row: 4, col: 3 + shift },
        { row: 4, col: 4 + shift },
        { row: 2, col: 2 + shift },
        { row: 2, col: 3 + shift },
      );
      rawApples = [
        { row: 6, col: 4 },
        { row: 4, col: 5 + shift },
        { row: 3, col: 3 + shift },
        { row: 1, col: 3 + shift },
      ];
      portal = { row: 1, col: 2 + shift };
      candidateSpikes = [
        { row: 6, col: 7 },
        { row: 6, col: 0 },
        { row: 3, col: 6 },
      ];
      break;
    }

    default: {
      // Shape 7: Double Ledge Overhang
      wormStart = { row: 6, col: 3 };
      if (!options.noPit) {
        addFloor([6]);
        pits.push({ row: 7, col: 6 });
        blocks.push({ row: 6, col: 5 });
      } else {
        addFloor();
      }
      platforms.push(
        { row: 5, col: 7 },
        { row: 4, col: 4 },
        { row: 4, col: 5 },
        { row: 2, col: 2 },
        { row: 2, col: 3 },
        { row: 2, col: 4 },
      );
      rawApples = [
        { row: 6, col: 4 },
        { row: 3, col: 5 },
        { row: 3, col: 4 },
        { row: 1, col: 3 },
      ];
      portal = { row: 1, col: 2 };
      candidateSpikes = [
        { row: 6, col: 0 },
        { row: 6, col: 7 },
        { row: 3, col: 2 },
      ];
      break;
    }
  }

  // Deduplicate apples
  const seenAppleKeys = new Set();
  rawApples = rawApples.filter((a) => {
    const k = `${a.row}-${a.col}`;
    if (seenAppleKeys.has(k)) return false;
    seenAppleKeys.add(k);
    return true;
  });

  // Add tier-scaled spikes
  const maxSpikes = options.noSpikes ? 0 : tier.spikeCount;
  for (const sp of candidateSpikes) {
    if (spikes.length >= maxSpikes) break;
    const busy =
      pits.some((p) => p.row === sp.row && p.col === sp.col) ||
      blocks.some((b) => b.row === sp.row && b.col === sp.col) ||
      (sp.row === wormStart.row &&
        sp.col >= wormStart.col - 2 &&
        sp.col <= wormStart.col + 1) ||
      (sp.row === portal.row && sp.col === portal.col) ||
      rawApples.some((a) => a.row === sp.row && a.col === sp.col) ||
      platforms.some((p) => p.row === sp.row && p.col === sp.col);
    if (!busy) {
      spikes.push(sp);
    }
  }

  // Advanced Obstacles (Ice Tiles, Breakable Blocks, Teleporters)
  const isCellFree = (r, c) =>
    r >= 0 &&
    r < BOARD_SIZE &&
    c >= 0 &&
    c < BOARD_SIZE &&
    !pits.some((p) => p.row === r && p.col === c) &&
    !blocks.some((b) => b.row === r && b.col === c) &&
    !(
      r === wormStart.row &&
      c >= wormStart.col - 2 &&
      c <= wormStart.col + 1
    ) &&
    !(r === portal.row && c === portal.col) &&
    !rawApples.some((a) => a.row === r && a.col === c) &&
    !platforms.some((p) => p.row === r && p.col === c) &&
    !spikes.some((s) => s.row === r && s.col === c);

  if (!options.noAdvanced) {
    if (levelNum >= 7 && levelNum % 3 === 1) {
      for (let c = 1; c <= 6; c++) {
        if (isCellFree(6, c)) {
          iceTiles.push({ row: 6, col: c });
          break;
        }
      }
    }

    if (levelNum >= 10 && levelNum % 3 === 2) {
      for (let c = 1; c <= 6; c++) {
        if (
          isCellFree(6, c) &&
          !iceTiles.some((i) => i.row === 6 && i.col === c)
        ) {
          breakableBlocks.push({ row: 6, col: c });
          break;
        }
      }
    }

    if (levelNum >= 15 && levelNum % 4 === 3) {
      const freeCells = [];
      for (let c = 0; c < BOARD_SIZE; c++) {
        if (
          isCellFree(6, c) &&
          !iceTiles.some((i) => i.row === 6 && i.col === c) &&
          !breakableBlocks.some((b) => b.row === 6 && b.col === c)
        ) {
          freeCells.push({ row: 6, col: c });
        }
      }
      if (freeCells.length >= 2) {
        teleporters = [freeCells[0], freeCells[freeCells.length - 1]];
      }
    }
  }

  const objective =
    options.forceObjective ||
    raw.objective ||
    (levelNum >= 14 && levelNum % 6 === 0
      ? "key_gate"
      : levelNum >= 18 && levelNum % 8 === 0
        ? "rescue"
        : levelNum >= 9 && levelNum % 5 === 0
          ? "length"
          : "reach_portal");

  let lockedGates = [];
  let keyItem = null;
  let rescueTarget = null;

  const freeFloorCell = () =>
    [0, 1, 2, 3, 4, 5, 6, 7]
      .map((c) => ({ row: 6, col: c }))
      .find(
        (cell) =>
          isCellFree(cell.row, cell.col) &&
          !iceTiles.some((i) => i.row === cell.row && i.col === cell.col) &&
          !breakableBlocks.some(
            (b) => b.row === cell.row && b.col === cell.col,
          ) &&
          !teleporters.some((t) => t.row === cell.row && t.col === cell.col),
      );

  if (objective === "key_gate") {
    const kCell = freeFloorCell();
    const gCol = portal.col === 7 ? 6 : portal.col + 1;
    const gBusy =
      rawApples.some((a) => a.row === portal.row && a.col === gCol) ||
      platforms.some((p) => p.row === portal.row && p.col === gCol);
    if (kCell && !gBusy) {
      keyItem = kCell;
      lockedGates = [{ row: portal.row, col: gCol }];
    }
  } else if (objective === "rescue") {
    const rCell = freeFloorCell();
    if (rCell) rescueTarget = rCell;
  }

  const apples = rawApples.map((a, idx) => ({
    ...a,
    type: assignSpecialAppleType(levelNum, idx, rawApples.length),
  }));

  const occupied = new Set([
    `${wormStart.row}-${wormStart.col}`,
    `${wormStart.row}-${wormStart.col - 1}`,
    `${wormStart.row}-${wormStart.col - 2}`,
    `${portal.row}-${portal.col}`,
    ...apples.map((a) => `${a.row}-${a.col}`),
    ...platforms.map((p) => `${p.row}-${p.col}`),
    ...spikes.map((s) => `${s.row}-${s.col}`),
    ...pits.map((p) => `${p.row}-${p.col}`),
    ...blocks.map((b) => `${b.row}-${b.col}`),
    ...iceTiles.map((i) => `${i.row}-${i.col}`),
    ...breakableBlocks.map((b) => `${b.row}-${b.col}`),
    ...teleporters.map((t) => `${t.row}-${t.col}`),
    ...lockedGates.map((g) => `${g.row}-${g.col}`),
    ...(keyItem ? [`${keyItem.row}-${keyItem.col}`] : []),
    ...(rescueTarget ? [`${rescueTarget.row}-${rescueTarget.col}`] : []),
  ]);

  return {
    id: levelNum,
    difficulty: tier.difficulty,
    objective:
      objective === "key_gate" && !keyItem
        ? "reach_portal"
        : objective === "rescue" && !rescueTarget
          ? "reach_portal"
          : objective,
    moveLimit: tier.moveLimit,
    targetLength: objective === "length" ? 3 + apples.length : 0,
    wormStart,
    apples,
    portal,
    platforms,
    spikes,
    pits,
    lockedGates,
    blocks,
    iceTiles,
    breakableBlocks,
    teleporters,
    keyItem,
    rescueTarget,
    occupiedKeys: occupied,
  };
}

function isSolvableWithSolver(levelObj) {
  const route = solveLevelRoute({
    levelId: levelObj.id,
    worm: [
      levelObj.wormStart,
      { row: levelObj.wormStart.row, col: levelObj.wormStart.col - 1 },
      { row: levelObj.wormStart.row, col: levelObj.wormStart.col - 2 },
    ],
    apples: levelObj.apples,
    blocks: levelObj.blocks,
    platforms: levelObj.platforms,
    spikes: levelObj.spikes,
    pits: levelObj.pits,
    iceTiles: levelObj.iceTiles,
    breakableBlocks: levelObj.breakableBlocks,
    teleporters: levelObj.teleporters,
    lockedGates: levelObj.lockedGates,
    keyItem: levelObj.keyItem,
    rescueTarget: levelObj.rescueTarget,
    hasKey: !levelObj.keyItem,
    rescued: !levelObj.rescueTarget,
    portal: levelObj.portal,
    targetAppleCount: levelObj.apples.length,
    objective: levelObj.objective,
    targetLength: levelObj.targetLength,
    moveLimit: levelObj.moveLimit,
  });
  return route.length > 0;
}

const resolvedLevelCache = new Map();
const usedSignatures = new Set();

export function normalizeLevel(raw) {
  const levelNum = raw.levelId || raw.id || 1;
  if (resolvedLevelCache.has(levelNum)) {
    return resolvedLevelCache.get(levelNum);
  }

  for (let attempt = 0; attempt < 40; attempt++) {
    const candidate = generateCandidateLevel(levelNum, attempt, raw, {
      noAdvanced: attempt >= 10,
      noSpikes: attempt >= 20,
      noPit: attempt >= 30,
      forceObjective: attempt >= 15 ? "reach_portal" : undefined,
    });

    const sig = getLayoutSignature(candidate);
    if (usedSignatures.has(sig)) continue;

    if (isSolvableWithSolver(candidate)) {
      usedSignatures.add(sig);
      resolvedLevelCache.set(levelNum, candidate);
      return candidate;
    }
  }

  const fallback = generateCandidateLevel(levelNum, levelNum + 99, raw, {
    noAdvanced: true,
    noSpikes: true,
    noPit: true,
    forceObjective: "reach_portal",
  });
  resolvedLevelCache.set(levelNum, fallback);
  return fallback;
}

export function getLevelById(levelId) {
  const numericId = Number(levelId) || 1;
  const raw = levelData.find(
    (item) => (item.levelId || item.id) === numericId,
  ) || {
    levelId: numericId,
  };
  return normalizeLevel(raw);
}

export function getAllLevels() {
  return Array.from({ length: 50 }, (_, idx) => getLevelById(idx + 1));
}
