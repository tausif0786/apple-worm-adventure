
import levelData from "../data/levels/levelData.js";

const errors = [];
const warnings = [];

const validDifficulties = [
  "tutorial",
  "easy",
  "medium",
  "hard",
  "expert"
];

const validObjectives = [
  "reach_portal",
  "collect",
  "length",
  "key_gate",
  "limited_moves",
  "perfect_route",
  "rescue"
];

const validObstacleTypes = [
  "wall",
  "spike",
  "pit",
  "locked_gate",
  "moving_block"
];

const getKey = (position) => `${position.x},${position.y}`;

const isInsideGrid = (position, rows, columns) => {
  return (
    Number.isInteger(position?.x) &&
    Number.isInteger(position?.y) &&
    position.x >= 0 &&
    position.y >= 0 &&
    position.x < columns &&
    position.y < rows
  );
};

const checkPosition = (position, label, level, rows, columns) => {
  if (!isInsideGrid(position, rows, columns)) {
    errors.push(
      `Level ${level.levelId}: ${label} has invalid position (${position?.x}, ${position?.y})`
    );
    return false;
  }

  return true;
};

const validateLevels = () => {
  console.log("\n========== LEVEL VALIDATION ==========\n");

  if (!Array.isArray(levelData)) {
    console.error("Level data is not an array.");
    process.exitCode = 1;
    return;
  }

  if (levelData.length !== 50) {
    errors.push(`Expected 50 levels, found ${levelData.length}.`);
  }

  const levelIds = new Set();
  const difficultyCounts = {};

  for (const difficulty of validDifficulties) {
    difficultyCounts[difficulty] = 0;
  }

  for (const level of levelData) {
    const id = level.levelId;

    if (levelIds.has(id)) {
      errors.push(`Duplicate level ID: ${id}`);
    }

    levelIds.add(id);

    if (!validDifficulties.includes(level.difficulty)) {
      errors.push(`Level ${id}: Invalid difficulty.`);
    } else {
      difficultyCounts[level.difficulty]++;
    }

    const rows = level.grid?.rows;
    const columns = level.grid?.columns;

    if (
      !Number.isInteger(rows) ||
      !Number.isInteger(columns) ||
      rows < 1 ||
      columns < 1
    ) {
      errors.push(`Level ${id}: Invalid grid dimensions.`);
      continue;
    }

    if (!Number.isInteger(level.moveLimit) || level.moveLimit < 1) {
      errors.push(`Level ${id}: Invalid move limit.`);
    }

    if (!validObjectives.includes(level.objective)) {
      errors.push(`Level ${id}: Invalid objective.`);
    }

    const wormValid = checkPosition(
      level.wormStart,
      "Worm start",
      level,
      rows,
      columns
    );

    const portalValid = checkPosition(
      level.portal,
      "Portal",
      level,
      rows,
      columns
    );

    const occupiedPositions = new Map();

    const addPosition = (position, label) => {
      if (!isInsideGrid(position, rows, columns)) {
        return;
      }

      const key = getKey(position);

      if (occupiedPositions.has(key)) {
        errors.push(
          `Level ${id}: ${label} overlaps with ${occupiedPositions.get(key)} at (${key}).`
        );
      } else {
        occupiedPositions.set(key, label);
      }
    };

    if (wormValid) {
      addPosition(level.wormStart, "Worm start");
    }

    if (portalValid) {
      addPosition(level.portal, "Portal");
    }

    const applePositions = new Set();

    for (const [index, apple] of (level.apples || []).entries()) {
      const valid = checkPosition(
        apple,
        `Apple ${index + 1}`,
        level,
        rows,
        columns
      );

      if (!valid) continue;

      const key = getKey(apple);

      if (applePositions.has(key)) {
        errors.push(`Level ${id}: Duplicate apple at (${key}).`);
      }

      applePositions.add(key);
      addPosition(apple, `Apple ${index + 1}`);
    }

    const obstaclePositions = new Set();

    for (const [index, obstacle] of (level.obstacles || []).entries()) {
      if (!validObstacleTypes.includes(obstacle.type)) {
        errors.push(
          `Level ${id}: Invalid obstacle type at obstacle ${index + 1}.`
        );
      }

      const valid = checkPosition(
        obstacle.position,
        `Obstacle ${index + 1}`,
        level,
        rows,
        columns
      );

      if (!valid) continue;

      const key = getKey(obstacle.position);

      if (obstaclePositions.has(key)) {
        errors.push(`Level ${id}: Duplicate obstacle at (${key}).`);
      }

      obstaclePositions.add(key);
      addPosition(obstacle.position, `Obstacle ${index + 1}`);
    }

    if (
      ["collect", "length", "key_gate", "rescue"].includes(level.objective)
    ) {
      warnings.push(
        `Level ${id}: Objective "${level.objective}" needs additional gameplay target data.`
      );
    }
  }

  for (let id = 1; id <= 50; id++) {
    if (!levelIds.has(id)) {
      errors.push(`Missing level ID: ${id}`);
    }
  }

  console.log("Total Levels:", levelData.length);

  console.log("\nDifficulty Distribution:");

  for (const [difficulty, count] of Object.entries(difficultyCounts)) {
    console.log(`${difficulty}: ${count}`);
  }

  console.log("\nErrors:", errors.length);

  if (errors.length > 0) {
    errors.forEach((error) => console.log("ERROR:", error));
  }

  console.log("\nWarnings:", warnings.length);

  if (warnings.length > 0) {
    warnings.forEach((warning) => console.log("WARNING:", warning));
  }

  console.log("\n========== VALIDATION COMPLETE ==========\n");

  if (errors.length > 0) {
    process.exitCode = 1;
  } else {
    console.log("All structural checks passed.");
  }

  console.log(
    "Note: Structural validation does not prove gameplay solvability."
  );
};

validateLevels();
