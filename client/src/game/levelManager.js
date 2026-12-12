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
      moveLimit: 43 - Math.floor((levelNum - 11) / 2),
      spikeCount: levelNum >= 14 ? 2 : 1,
    };
  }
  if (levelNum <= 30) {
    return {
      difficulty: "medium",
      moveLimit: 40 - Math.floor((levelNum - 21) / 2),
      spikeCount: 2,
    };
  }
  if (levelNum <= 40) {
    return {
      difficulty: "hard",
      moveLimit: 38 - Math.floor((levelNum - 31) / 2),
      spikeCount: levelNum >= 35 ? 3 : 2,
    };
  }
  return {
    difficulty: "expert",
    moveLimit: 36 - Math.floor((levelNum - 41) / 2),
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
  const pits = lvl.pits
    .map((x) => `${x.row},${x.col}`)
    .sort()
    .join(";");
  return `${lvl.wormStart.row},${lvl.wormStart.col}|${lvl.portal.row},${lvl.portal.col}|${p}|${a}|${b}|${pits}`;
}

function buildInitialWormSegments(wormStart, direction = "right") {
  const stepBack = direction === "left" ? 1 : -1;
  return [
    { row: wormStart.row, col: wormStart.col },
    { row: wormStart.row, col: wormStart.col + stepBack },
    { row: wormStart.row, col: wormStart.col + stepBack * 2 },
  ];
}

function generateCandidateLevel(levelNum, attempt, raw = {}, options = {}) {
  const tier = getTierConfig(levelNum);
  const chapter = Math.floor((levelNum - 1) / 10); // 0..4 across 50 levels
  const archetype = (levelNum - 1 + attempt) % 10; // 10 distinct base archetypes
  const cMod = chapter % 2; // 0 or 1 structural shift
  const cStep = chapter % 3; // 0, 1, or 2 horizontal offset

  let wormStart = { row: 6, col: 2 };
  let direction = "right";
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

  switch (archetype) {
    case 0: {
      // Archetype 0 (Levels 1, 11, 21, 31, 41): Ascending Grove Staircase
      wormStart = { row: 6, col: 2 };
      direction = "right";
      if (!options.noPit && chapter >= 2) {
        addFloor([4]);
        pits.push({ row: 7, col: 4 });
        blocks.push({ row: 6, col: 3 });
      } else {
        addFloor();
      }
      platforms.push(
        { row: 5, col: 5 - cMod },
        { row: 5, col: 6 - cMod },
        { row: 3, col: 6 - cMod },
        { row: 3, col: 7 - cMod },
      );
      rawApples = [
        { row: 6, col: chapter >= 2 ? 5 : 4 },
        { row: 4, col: 5 - cMod },
        { row: 2, col: 6 - cMod },
      ];
      if (chapter >= 1) {
        platforms.push({ row: 1, col: 4 + cMod }, { row: 1, col: 5 + cMod });
        rawApples.push({ row: 0, col: 4 + cMod });
        portal = { row: 0, col: 5 + cMod };
      } else {
        portal = { row: 2, col: 7 };
      }
      candidateSpikes = [
        { row: 6, col: 7 },
        { row: 6, col: 0 },
        { row: 4, col: 7 },
      ];
      break;
    }

    case 1: {
      // Archetype 1 (Levels 2, 12, 22, 32, 42): Westward Sky Climb (Right -> Left)
      wormStart = { row: 6, col: 5 };
      direction = "left";
      if (!options.noPit && chapter >= 2) {
        addFloor([3]);
        pits.push({ row: 7, col: 3 });
        blocks.push({ row: 6, col: 4 });
      } else {
        addFloor();
      }
      platforms.push(
        { row: 5, col: 1 + cMod },
        { row: 5, col: 2 + cMod },
        { row: 3, col: 0 + cMod },
        { row: 3, col: 1 + cMod },
      );
      rawApples = [
        { row: 6, col: chapter >= 2 ? 2 : 3 },
        { row: 4, col: 2 + cMod },
        { row: 2, col: 1 + cMod },
      ];
      if (chapter >= 1) {
        platforms.push({ row: 1, col: 1 + cMod }, { row: 1, col: 2 + cMod });
        rawApples.push({ row: 0, col: 1 + cMod });
        portal = { row: 0, col: 2 + cMod };
      } else {
        portal = { row: 2, col: 0 };
      }
      candidateSpikes = [
        { row: 6, col: 0 },
        { row: 6, col: 7 },
        { row: 4, col: 3 },
      ];
      break;
    }

    case 2: {
      // Archetype 2 (Levels 3, 13, 23, 33, 43): Twin Island Split
      wormStart = { row: 6, col: 3 };
      direction = "right";
      if (!options.noPit && chapter >= 3) {
        addFloor([5]);
        pits.push({ row: 7, col: 5 });
        blocks.push({ row: 6, col: 4 });
      } else {
        addFloor();
      }
      platforms.push(
        { row: 5, col: 0 },
        { row: 5, col: 1 },
        { row: 5, col: 6 },
        { row: 5, col: 7 },
        { row: 3, col: 3 + cStep },
        { row: 3, col: 4 + cStep },
        { row: 1, col: 4 + cStep },
        { row: 1, col: 5 + cStep },
      );
      rawApples = [
        { row: 4, col: 1 },
        { row: 6, col: chapter >= 3 ? 6 : 5 },
        { row: 2, col: 3 + cStep },
        { row: 0, col: 4 + cStep },
      ];
      portal = { row: 0, col: 5 + cStep };
      candidateSpikes = [
        { row: 6, col: 7 },
        { row: 6, col: 0 },
        { row: 4, col: 6 },
      ];
      break;
    }

    case 3: {
      // Archetype 3 (Levels 4, 14, 24, 34, 44): Canyon Stone Bridge
      wormStart = { row: 6, col: 2 };
      direction = "right";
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
        { row: 3, col: 4 + cMod },
        { row: 3, col: 5 + cMod },
      );
      rawApples = [
        { row: 6, col: 3 },
        { row: 4, col: 6 },
        { row: 2, col: 4 + cMod },
      ];
      if (chapter >= 1) {
        platforms.push({ row: 1, col: 5 + cMod }, { row: 1, col: 6 + cMod });
        rawApples.push({ row: 0, col: 5 + cMod });
        portal = { row: 0, col: 6 + cMod };
      } else {
        portal = { row: 2, col: 5 + cMod };
      }
      candidateSpikes = [
        { row: 6, col: 7 },
        { row: 6, col: 0 },
        { row: 4, col: 5 },
      ];
      break;
    }

    case 4: {
      // Archetype 4 (Levels 5, 15, 25, 35, 45): Central Tower Summit
      wormStart = { row: 6, col: 2 };
      direction = "right";
      addFloor();
      platforms.push(
        { row: 5, col: 3 + cMod },
        { row: 5, col: 4 + cMod },
        { row: 4, col: 5 + cMod },
        { row: 4, col: 6 + cMod },
        { row: 2, col: 3 + cMod },
        { row: 2, col: 4 + cMod },
        { row: 1, col: 1 + cMod },
        { row: 1, col: 2 + cMod },
      );
      rawApples = [
        { row: 6, col: 5 + cMod },
        { row: 4, col: 3 + cMod },
        { row: 3, col: 5 + cMod },
        { row: 0, col: 2 + cMod },
      ];
      portal = { row: 0, col: 1 + cMod };
      candidateSpikes = [
        { row: 6, col: 7 },
        { row: 6, col: 0 },
        { row: 5, col: 7 },
      ];
      break;
    }

    case 5: {
      // Archetype 5 (Levels 6, 16, 26, 36, 46): West-Side Boulder Bridge
      wormStart = { row: 6, col: 5 };
      direction = "left";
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
        { row: 3, col: 1 + cMod },
        { row: 3, col: 2 + cMod },
        { row: 1, col: 2 + cMod },
        { row: 1, col: 3 + cMod },
      );
      rawApples = [
        { row: 6, col: 4 },
        { row: 4, col: 0 },
        { row: 2, col: 1 + cMod },
        { row: 0, col: 2 + cMod },
      ];
      if (chapter >= 2) {
        rawApples.push({ row: 4, col: 1 });
      }
      portal = { row: 0, col: 3 + cMod };
      candidateSpikes = [
        { row: 6, col: 7 },
        { row: 6, col: 0 },
        { row: 4, col: 3 },
      ];
      break;
    }

    case 6: {
      // Archetype 6 (Levels 7, 17, 27, 37, 47): Zig-Zag Cliff Switchback
      wormStart = { row: 6, col: 2 };
      direction = "right";
      addFloor();
      platforms.push(
        { row: 5, col: 5 + cMod },
        { row: 5, col: 6 + cMod },
        { row: 4, col: 3 + cMod },
        { row: 4, col: 4 + cMod },
        { row: 2, col: 2 + cMod },
        { row: 2, col: 3 + cMod },
        { row: 1, col: 4 + cMod },
        { row: 1, col: 5 + cMod },
      );
      rawApples = [
        { row: 6, col: 4 + cMod },
        { row: 4, col: 5 + cMod },
        { row: 3, col: 3 + cMod },
        { row: 0, col: 4 + cMod },
      ];
      portal = { row: 0, col: 5 + cMod };
      candidateSpikes = [
        { row: 6, col: 7 },
        { row: 6, col: 0 },
        { row: 3, col: 6 },
      ];
      break;
    }

    case 7: {
      // Archetype 7 (Levels 8, 18, 28, 38, 48): Double Ledge & East Pit
      wormStart = { row: 6, col: 2 };
      direction = "right";
      if (!options.noPit) {
        addFloor([6]);
        pits.push({ row: 7, col: 6 });
        blocks.push({ row: 6, col: 5 });
      } else {
        addFloor();
      }
      platforms.push(
        { row: 5, col: 7 },
        { row: 4, col: 4 - cMod },
        { row: 4, col: 5 - cMod },
        { row: 2, col: 2 + cMod },
        { row: 2, col: 3 + cMod },
        { row: 2, col: 4 + cMod },
      );
      rawApples = [
        { row: 6, col: 4 },
        { row: 3, col: 5 - cMod },
        { row: 1, col: 4 + cMod },
        { row: 1, col: 2 + cMod },
      ];
      portal = { row: 1, col: 3 + cMod };
      candidateSpikes = [
        { row: 6, col: 0 },
        { row: 6, col: 7 },
        { row: 3, col: 2 },
      ];
      break;
    }

    case 8: {
      // Archetype 8 (Levels 9, 19, 29, 39, 49): Grand Pyramid Terraces
      wormStart = { row: 6, col: 2 };
      direction = "right";
      if (!options.noPit && chapter >= 2) {
        addFloor([4]);
        pits.push({ row: 7, col: 4 });
        blocks.push({ row: 6, col: 3 });
      } else {
        addFloor();
      }
      platforms.push(
        { row: 5, col: 4 + cMod },
        { row: 5, col: 5 + cMod },
        { row: 5, col: 6 + cMod },
        { row: 3, col: 3 + cMod },
        { row: 3, col: 4 + cMod },
        { row: 3, col: 5 + cMod },
        { row: 1, col: 4 + cMod },
      );
      rawApples = [
        { row: 6, col: 5 + cMod },
        { row: 4, col: 6 + cMod },
        { row: 2, col: 3 + cMod },
        { row: 0, col: 4 + cMod },
      ];
      portal = { row: 2, col: 5 + cMod };
      candidateSpikes = [
        { row: 6, col: 0 },
        { row: 6, col: 7 },
        { row: 4, col: 3 },
      ];
      break;
    }

    default: {
      // Archetype 9 (Levels 10, 20, 30, 40, 50): Citadel Chapter Boss Gauntlet
      wormStart = { row: 6, col: 2 };
      direction = "right";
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
        { row: 4, col: 3 + cMod },
        { row: 4, col: 4 + cMod },
        { row: 2, col: 2 + cMod },
        { row: 2, col: 3 + cMod },
        { row: 1, col: 5 + cMod },
        { row: 1, col: 6 + cMod },
      );
      rawApples = [
        { row: 6, col: 3 },
        { row: 4, col: 6 },
        { row: 3, col: 3 + cMod },
        { row: 1, col: 2 + cMod },
        { row: 0, col: 5 + cMod },
      ];
      portal = { row: 0, col: 6 + cMod };
      candidateSpikes = [
        { row: 6, col: 0 },
        { row: 6, col: 7 },
        { row: 3, col: 6 },
      ];
      break;
    }
  }

  const worm = buildInitialWormSegments(wormStart, direction);
  const wormKeys = new Set(worm.map((s) => `${s.row}-${s.col}`));

  // Deduplicate apples and guarantee none overlap with worm body
  const seenAppleKeys = new Set();
  rawApples = rawApples.filter((a) => {
    const k = `${a.row}-${a.col}`;
    if (seenAppleKeys.has(k) || wormKeys.has(k)) return false;
    seenAppleKeys.add(k);
    return true;
  });

  // Add tier-scaled spikes
  const maxSpikes = options.noSpikes ? 0 : tier.spikeCount;
  for (const sp of candidateSpikes) {
    if (spikes.length >= maxSpikes) break;
    const k = `${sp.row}-${sp.col}`;
    const busy =
      wormKeys.has(k) ||
      pits.some((p) => p.row === sp.row && p.col === sp.col) ||
      blocks.some((b) => b.row === sp.row && b.col === sp.col) ||
      (sp.row === portal.row && sp.col === portal.col) ||
      rawApples.some((a) => a.row === sp.row && a.col === sp.col) ||
      platforms.some((p) => p.row === sp.row && p.col === sp.col);
    if (!busy) {
      spikes.push(sp);
    }
  }

  // Advanced Obstacles (Ice Tiles & Teleporters placed safely without soft-locking)
  const isCellFree = (r, c) =>
    r >= 0 &&
    r < BOARD_SIZE &&
    c >= 0 &&
    c < BOARD_SIZE &&
    !wormKeys.has(`${r}-${c}`) &&
    !pits.some((p) => p.row === r && p.col === c) &&
    !blocks.some((b) => b.row === r && b.col === c) &&
    !(r === portal.row && c === portal.col) &&
    !rawApples.some((a) => a.row === r && a.col === c) &&
    !platforms.some((p) => p.row === r && p.col === c) &&
    !spikes.some((s) => s.row === r && s.col === c);

  if (!options.noAdvanced) {
    if (levelNum >= 11 && levelNum % 4 === 1) {
      for (let c = 1; c <= 6; c++) {
        if (isCellFree(6, c) && isCellFree(6, c + 1) && isCellFree(6, c - 1)) {
          iceTiles.push({ row: 6, col: c });
          break;
        }
      }
    }

    if (levelNum >= 21 && levelNum % 5 === 2) {
      const freeCells = [];
      for (let c = 0; c < BOARD_SIZE; c++) {
        if (
          isCellFree(6, c) &&
          !iceTiles.some((i) => i.row === 6 && i.col === c)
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
          !teleporters.some((t) => t.row === cell.row && t.col === cell.col),
      );

  if (objective === "key_gate") {
    const kCell = freeFloorCell();
    const gCol = portal.col === 7 ? 6 : portal.col + 1;
    const gBusy =
      wormKeys.has(`${portal.row}-${gCol}`) ||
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
    ...wormKeys,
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
    direction,
    worm,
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
    worm: levelObj.worm,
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

  for (let attempt = 0; attempt < 30; attempt++) {
    const candidate = generateCandidateLevel(levelNum, attempt, raw, {
      noAdvanced: attempt >= 10,
      noSpikes: attempt >= 15,
      noPit: attempt >= 20,
      forceObjective: attempt >= 12 ? "reach_portal" : undefined,
    });

    const sig = getLayoutSignature(candidate);
    if (usedSignatures.has(sig)) continue;

    if (isSolvableWithSolver(candidate)) {
      usedSignatures.add(sig);
      resolvedLevelCache.set(levelNum, candidate);
      return candidate;
    }
  }

  const fallback = generateCandidateLevel(levelNum, levelNum % 10, raw, {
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
